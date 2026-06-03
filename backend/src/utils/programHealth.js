import { toDateOnly } from "./programCalculator.js";
import {
  LEGACY_PROGRAM_STATUS_MAP,
  normalizeProgramStatus,
} from "./programStatus.js";

export const PROGRAM_HEALTH = ["healthy", "at_risk", "delayed"];

/** @deprecated Use LEGACY_PROGRAM_STATUS_MAP from programStatus.js */
export const LEGACY_STATUS_MAP = LEGACY_PROGRAM_STATUS_MAP;

export { normalizeProgramStatus };

/**
 * Time-based expected progress (0–100) between start and estimated end.
 */
export const calculateExpectedProgress = (
  startDate,
  estimatedEndDate,
  asOf = new Date()
) => {
  if (!startDate || !estimatedEndDate) {
    return 0;
  }

  const start = toDateOnly(startDate).getTime();
  const end = toDateOnly(estimatedEndDate).getTime();
  const now = toDateOnly(asOf).getTime();

  if (now <= start) return 0;
  if (now >= end) return 100;

  return Math.round(((now - start) / (end - start)) * 100);
};

/**
 * Compare actual vs expected progress and schedule slip.
 */
export const calculateProgramHealth = ({
  expectedProgress,
  actualProgress,
  estimatedCompletionDate,
  endDate,
  status,
  atRiskThreshold = 15,
}) => {
  const normalizedStatus = normalizeProgramStatus(status);

  if (normalizedStatus === "completed") {
    return "healthy";
  }

  if (normalizedStatus === "archived" || normalizedStatus === "on_hold") {
    return "healthy";
  }

  const today = toDateOnly(new Date());
  const scheduleEnd = toDateOnly(estimatedCompletionDate || endDate);

  if (scheduleEnd && today > scheduleEnd && actualProgress < 100) {
    return "delayed";
  }

  const gap = expectedProgress - actualProgress;

  if (gap >= atRiskThreshold) {
    return "at_risk";
  }

  return "healthy";
};

/**
 * Sync progress fields on a program document or plain object.
 */
export const syncProgramProgress = (program) => {
  const commitmentValue =
    program.commitmentValue ??
    program.committedHours ??
    0;

  const completedValue =
    program.completedValue ??
    (program.deliveryUnit === "hours" || !program.deliveryUnit
      ? program.completedHours
      : 0) ??
    0;

  const remainingValue = Math.max(commitmentValue - completedValue, 0);
  const progressPercentage =
    commitmentValue > 0
      ? Math.min(100, Math.round((completedValue / commitmentValue) * 100))
      : 0;

  program.commitmentValue = commitmentValue;
  program.completedValue = completedValue;
  program.remainingValue = remainingValue;
  program.progressPercentage = progressPercentage;

  if (program.deliveryUnit === "hours" || !program.deliveryUnit) {
    program.committedHours = commitmentValue;
    program.completedHours = completedValue;
    program.remainingHours = remainingValue;
  }

  return program;
};

/**
 * Recompute health and attach planner-friendly metrics.
 */
export const enrichProgramMetrics = (program, asOf = new Date()) => {
  syncProgramProgress(program);

  const scheduleEnd =
    program.estimatedCompletionDate || program.endDate;

  const expectedProgress = calculateExpectedProgress(
    program.startDate,
    scheduleEnd,
    asOf
  );

  program.programHealth = calculateProgramHealth({
    expectedProgress,
    actualProgress: program.progressPercentage ?? 0,
    estimatedCompletionDate: program.estimatedCompletionDate,
    endDate: program.endDate,
    status: program.status,
  });

  program.expectedProgress = expectedProgress;

  return program;
};
