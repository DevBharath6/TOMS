import Session from "../models/Session.model.js";
import Program from "../models/Program.model.js";
import { enrichProgramMetrics } from "./programHealth.js";
import { recalculateProgramAfterCancellation } from "./sessionCancellation.js";
import { istDateOnlyUtc, utcToIstDateKey } from "./sessionTime.js";

/**
 * Elapsed whole months between program start and asOf (IST calendar months).
 */
export const calculateElapsedMonths = (startDate, asOf = new Date(), commitmentMonths = 0) => {
  if (!startDate) return 0;

  const startKey = utcToIstDateKey(startDate);
  const asOfKey = utcToIstDateKey(asOf);
  if (!startKey || !asOfKey) return 0;

  const [sy, sm] = startKey.split("-").map(Number);
  const [ay, am] = asOfKey.split("-").map(Number);

  let elapsed = (ay - sy) * 12 + (am - sm);
  if (elapsed < 0) elapsed = 0;

  return commitmentMonths > 0 ? Math.min(elapsed, commitmentMonths) : elapsed;
};

/**
 * Sum completed session contribution for hours/days programs.
 */
export const sumCompletedSessionValue = async (programId, deliveryUnit) => {
  const completed = await Session.find({
    programId,
    status: "completed",
  }).select("durationHours");

  if (deliveryUnit === "hours") {
    return completed.reduce((sum, s) => sum + (Number(s.durationHours) || 0), 0);
  }

  if (deliveryUnit === "days") {
    return completed.length;
  }

  return 0;
};

/**
 * Recalculate program progress from sessions (hours/days) or elapsed time (months).
 */
export const syncProgramProgressFromSessions = async (programId, asOf = new Date()) => {
  const program = await Program.findById(programId);
  if (!program) return null;

  const deliveryUnit = program.deliveryUnit || "hours";
  const commitmentValue =
    program.commitmentValue ?? program.committedHours ?? 0;

  if (deliveryUnit === "months") {
    program.completedValue = calculateElapsedMonths(
      program.startDate,
      asOf,
      commitmentValue
    );
  } else {
    program.completedValue = await sumCompletedSessionValue(programId, deliveryUnit);

    if (deliveryUnit === "hours") {
      program.completedHours = program.completedValue;
    }
  }

  enrichProgramMetrics(program, asOf);
  await program.save();
  return program;
};

/**
 * After cancellation — replan remaining commitment (hours/days); months uses elapsed only.
 */
export const handleProgramAfterSessionCancellation = async (programId) => {
  const program = await Program.findById(programId);
  if (!program) return null;

  const deliveryUnit = program.deliveryUnit || "hours";

  if (deliveryUnit === "months") {
    return syncProgramProgressFromSessions(programId);
  }

  await syncProgramProgressFromSessions(programId);
  return recalculateProgramAfterCancellation(program);
};
