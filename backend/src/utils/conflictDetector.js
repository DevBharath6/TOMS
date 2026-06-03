import Session from "../models/Session.model.js";
import { allSessionTrainerIds } from "./trainerIds.js";
import { istDateOnlyUtc, timesOverlap, utcToIstDateKey } from "./sessionTime.js";

/** Statuses that block the same trainer/room slot. */
export const BLOCKING_STATUSES = ["scheduled", "completed"];

/**
 * Find sessions that overlap a proposed slot on the same IST day.
 */
export const findOverlappingSessions = async ({
  sessionDate,
  startTime,
  endTime,
  trainerId,
  roomId,
  excludeSessionId,
}) => {
  const dateKey =
    typeof sessionDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sessionDate)
      ? sessionDate
      : utcToIstDateKey(sessionDate);

  if (!dateKey) {
    return [];
  }

  const sessionDateUtc = istDateOnlyUtc(dateKey);

  const baseFilter = {
    status: { $in: BLOCKING_STATUSES },
    isArchived: { $ne: true },
    sessionDate: sessionDateUtc,
    ...(excludeSessionId ? { _id: { $ne: excludeSessionId } } : {}),
  };

  const queries = [];

  if (trainerId) {
    queries.push(
      Session.find({
        ...baseFilter,
        $or: [{ trainerId }, { secondaryTrainerIds: trainerId }],
      })
        .populate("programId", "programName programCode")
        .populate("trainerId", "employeeId")
        .lean()
    );
  } else {
    queries.push(Promise.resolve([]));
  }

  if (roomId) {
    queries.push(
      Session.find({ ...baseFilter, roomId })
        .populate("programId", "programName programCode")
        .populate("roomId", "roomName roomCode")
        .lean()
    );
  } else {
    queries.push(Promise.resolve([]));
  }

  const [trainerSessions, roomSessions] = await Promise.all(queries);

  const conflicts = [];
  const seen = new Set();

  const checkSession = (session, conflictType) => {
    const sessionDay = utcToIstDateKey(session.sessionDate);
    if (sessionDay !== dateKey) return;

    if (!timesOverlap(startTime, endTime, session.startTime, session.endTime)) {
      return;
    }

    const key = `${session._id}-${conflictType}`;
    if (seen.has(key)) return;
    seen.add(key);

    conflicts.push({
      conflictType,
      sessionId: session._id,
      sessionCode: session.sessionCode,
      programName: session.programId?.programName,
      programCode: session.programId?.programCode,
      roomName: session.roomId?.roomName,
      roomCode: session.roomId?.roomCode,
      startTime: session.startTime,
      endTime: session.endTime,
      status: session.status,
    });
  };

  trainerSessions.forEach((s) => checkSession(s, "trainer"));
  roomSessions.forEach((s) => checkSession(s, "room"));

  return conflicts;
};

export const formatConflictMessage = (conflicts) => {
  if (!conflicts.length) return "Scheduling conflict detected";

  const first = conflicts[0];
  if (first.conflictType === "trainer") {
    return `Trainer is already assigned to ${first.sessionCode} (${first.startTime}–${first.endTime})${
      first.programName ? ` for ${first.programName}` : ""
    }.`;
  }

  return `Room is already booked for ${first.sessionCode} (${first.startTime}–${first.endTime})${
    first.roomName ? ` — ${first.roomName}` : ""
  }.`;
};

export const assertNoConflicts = async (input) => {
  const conflicts = await findOverlappingSessions(input);

  if (conflicts.length) {
    const error = new Error(formatConflictMessage(conflicts));
    error.statusCode = 409;
    error.conflicts = conflicts;
    throw error;
  }

  return conflicts;
};

/** Run conflict checks for primary and each secondary trainer. */
export const assertNoConflictsForTrainers = async ({
  trainerId,
  secondaryTrainerIds = [],
  ...rest
}) => {
  const ids = allSessionTrainerIds({ trainerId, secondaryTrainerIds });

  for (const tid of ids) {
    await assertNoConflicts({ ...rest, trainerId: tid });
  }
};
