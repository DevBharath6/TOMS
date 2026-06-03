import Session from "../models/Session.model.js";
import { istDateOnlyUtc, utcToIstDateKey } from "./sessionTime.js";

/**
 * Count scheduled sessions on or after today (IST) for a program.
 */
export const countFutureScheduledSessionsForProgram = async (
  programId,
  { excludeSessionId } = {}
) => {
  const todayKey = utcToIstDateKey(new Date());
  const todayUtc = istDateOnlyUtc(todayKey);

  const filter = {
    programId,
    status: "scheduled",
    isArchived: { $ne: true },
    sessionDate: { $gte: todayUtc },
  };

  if (excludeSessionId) {
    filter._id = { $ne: excludeSessionId };
  }

  return Session.countDocuments(filter);
};

/**
 * Count future scheduled sessions for a trainer.
 */
export const countFutureScheduledSessionsForTrainer = async (trainerId) => {
  const todayKey = utcToIstDateKey(new Date());
  const todayUtc = istDateOnlyUtc(todayKey);

  return Session.countDocuments({
    trainerId,
    status: "scheduled",
    isArchived: { $ne: true },
    sessionDate: { $gte: todayUtc },
  });
};

export const isSessionScheduledInFuture = (session) => {
  if (session.status !== "scheduled") return false;
  const todayKey = utcToIstDateKey(new Date());
  const sessionKey = utcToIstDateKey(session.sessionDate);
  if (!todayKey || !sessionKey) return false;
  return sessionKey >= todayKey;
};
