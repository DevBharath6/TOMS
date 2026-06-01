import { calculateProgramPlan } from "./programCalculator.js";
import { enrichProgramMetrics } from "./programHealth.js";

/**
 * Sprint 4 prep — session cancellation must not increase progress.
 * Remaining commitment increases; completion date recalculates.
 */

export const applySessionCancellation = (program, cancelledSession = {}) => {
  const hoursCancelled = Number(cancelledSession.durationHours) || 0;

  if (hoursCancelled <= 0) {
    return program;
  }

  const deliveryUnit = program.deliveryUnit || "hours";

  if (deliveryUnit === "hours") {
    program.completedValue = Math.max(
      (program.completedValue ?? program.completedHours ?? 0) - hoursCancelled,
      0
    );
    program.completedHours = program.completedValue;
  }

  return recalculateProgramAfterCancellation(program);
};

export const recalculateProgramAfterCancellation = (program) => {
  const remaining =
    Math.max(
      (program.commitmentValue ?? program.committedHours ?? 0) -
        (program.completedValue ?? program.completedHours ?? 0),
      0
    );

  if (remaining <= 0) {
    return enrichProgramMetrics(program);
  }

  const plan = calculateProgramPlan({
    deliveryUnit: program.deliveryUnit || "hours",
    commitmentValue: remaining,
    dailyAllocation: program.dailyAllocation || 1,
    startDate: new Date(),
    sessionFrequency: program.sessionFrequency || "daily",
    workingDays: program.workingDays,
    holidayDates: program.holidayDates,
    clientHolidayDates: program.clientHolidayDates,
    trainerLeaveDates: program.trainerLeaveDates,
  });

  program.estimatedCompletionDate = plan.estimatedCompletionDate;
  program.estimatedWorkingDays = plan.estimatedWorkingDays;
  program.endDate = plan.endDate;

  return enrichProgramMetrics(program);
};

/**
 * Sprint 4 — apply completed session delivery to program progress.
 */
export const applySessionCompletion = (program, session = {}) => {
  const hours = Number(session.durationHours) || 0;
  const deliveryUnit = program.deliveryUnit || "hours";

  if (deliveryUnit === "hours" && hours > 0) {
    program.completedValue = (program.completedValue ?? 0) + hours;
    program.completedHours = program.completedValue;
  } else if (deliveryUnit === "days") {
    program.completedValue = (program.completedValue ?? 0) + 1;
  }

  return enrichProgramMetrics(program);
};
