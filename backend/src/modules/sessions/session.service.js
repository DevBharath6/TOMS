import Session from "../../models/Session.model.js";
import Program from "../../models/Program.model.js";
import Trainer from "../../models/Trainer.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { assertNoConflictsForTrainers } from "../../utils/conflictDetector.js";
import {
  normalizeSecondaryTrainerIds,
  sessionIncludesTrainer,
} from "../../utils/trainerIds.js";
import { checkSessionAvailability } from "../../utils/availabilityChecker.js";
import { emitSessionEvent, SESSION_EVENTS } from "../../utils/sessionEvents.js";
import { istDateOnlyUtc } from "../../utils/sessionTime.js";
import { logActivity } from "../../services/activityLog.service.js";
import {
  countFutureScheduledSessionsForProgram,
  isSessionScheduledInFuture,
} from "../../utils/sessionQueries.js";

const generateSessionCode = async () => {
  const count = await Session.countDocuments();
  return `SES-${String(count + 1).padStart(5, "0")}`;
};

export const getTrainerIdForUser = async (userId) => {
  const trainer = await Trainer.findOne({ userId });
  return trainer?._id ?? null;
};

const populateSessionQuery = (query) =>
  query
    .populate("programId", "programName programCode clientId deliveryUnit status")
    .populate("clientId", "clientName clientCode")
    .populate({
      path: "trainerId",
      populate: { path: "userId", select: "firstName lastName email" },
    })
    .populate({
      path: "secondaryTrainerIds",
      populate: { path: "userId", select: "firstName lastName email" },
    })
    .populate("roomId", "roomName roomCode roomType location")
    .populate("createdBy", "firstName lastName email")
    .populate("updatedBy", "firstName lastName email")
    .populate("completedBy", "firstName lastName email");

const buildListFilter = ({
  programId,
  trainerId,
  roomId,
  clientId,
  status,
  date,
  from,
  to,
  search,
  includeArchived = false,
}) => {
  const filter = {};

  if (!includeArchived) {
    filter.isArchived = { $ne: true };
  }

  if (programId) filter.programId = programId;
  if (trainerId) {
    filter.$and = filter.$and || [];
    filter.$and.push({
      $or: [{ trainerId }, { secondaryTrainerIds: trainerId }],
    });
  }
  if (roomId) filter.roomId = roomId;
  if (clientId) filter.clientId = clientId;
  if (status) filter.status = status;

  if (date) {
    const day = istDateOnlyUtc(date);
    if (day) filter.sessionDate = day;
  } else if (from || to) {
    filter.startAt = {};
    if (from) {
      const rangeStart = istDateOnlyUtc(from);
      if (rangeStart) filter.startAt.$gte = rangeStart;
    }
    if (to) {
      // `to` is an exclusive IST date (YYYY-MM-DD), matching FullCalendar's range end.
      const rangeEnd = istDateOnlyUtc(to);
      if (rangeEnd) filter.startAt.$lt = rangeEnd;
    }
  }

  if (search) {
    const regex = new RegExp(search, "i");
    filter.$and = filter.$and || [];
    filter.$and.push({
      $or: [{ sessionCode: regex }, { topicCovered: regex }, { notes: regex }],
    });
  }

  return filter;
};

export const getSessions = async (query) => {
  const { page, limit } = query;
  const filter = buildListFilter(query);
  const skip = (page - 1) * limit;

  const [sessions, total] = await Promise.all([
    populateSessionQuery(
      Session.find(filter).sort({ startAt: 1 }).skip(skip).limit(limit)
    ),
    Session.countDocuments(filter),
  ]);

  return {
    sessions,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

/** All sessions in range — no pagination cap (used by calendar). */
export const getSessionsForCalendar = async (query) =>
  populateSessionQuery(Session.find(buildListFilter(query)).sort({ startAt: 1 }));

export const getSessionById = async (id) => {
  const session = await populateSessionQuery(Session.findById(id));

  if (!session) {
    throw new ApiError(404, "Session not found");
  }

  return session;
};

export const createSession = async (data, userId) => {
  const schedule = data._schedule;
  if (!schedule?.valid) {
    throw new ApiError(400, "Invalid session schedule");
  }

  const program = await Program.findById(data.programId);
  if (!program) {
    throw new ApiError(400, "Program not found");
  }

  const roomId = data.roomId || null;
  const deliveryMode = data.deliveryMode || program.mode;
  const secondaryTrainerIds = normalizeSecondaryTrainerIds(
    data.secondaryTrainerIds,
    data.trainerId
  );

  const availability = await checkSessionAvailability({
    programId: data.programId,
    trainerId: data.trainerId,
    roomId,
    deliveryMode,
    sessionDate: schedule.sessionDateUtc,
  });

  if (!availability.allowed) {
    throw new ApiError(400, "Validation failed", availability.errors);
  }

  try {
    await assertNoConflictsForTrainers({
      sessionDate: schedule.sessionDateUtc,
      startTime: data.startTime,
      endTime: data.endTime,
      trainerId: data.trainerId,
      secondaryTrainerIds,
      roomId,
    });
  } catch (error) {
    if (error.statusCode === 409) {
      throw new ApiError(409, error.message, error.conflicts);
    }
    throw error;
  }

  const sessionCode = await generateSessionCode();

  const session = await Session.create({
    sessionCode,
    programId: data.programId,
    clientId: program.clientId,
    trainerId: data.trainerId,
    secondaryTrainerIds,
    roomId: roomId || undefined,
    sessionDate: schedule.sessionDateUtc,
    startTime: data.startTime.trim(),
    endTime: data.endTime.trim(),
    startAt: schedule.startAt,
    endAt: schedule.endAt,
    durationHours: schedule.durationHours,
    deliveryMode,
    topicCovered: data.topicCovered?.trim() || "",
    meetingLink: data.meetingLink?.trim() || "",
    notes: data.notes?.trim() || "",
    status: "scheduled",
    attendanceStatus: "not_marked",
    attachments: [],
    createdBy: userId,
    updatedBy: userId,
  });

  if (data.runbookItemId) {
    const { linkRunbookItemToSession } = await import(
      "../runbooks/runbookDeliverySync.js"
    );
    await linkRunbookItemToSession(data.runbookItemId, session);
  }

  emitSessionEvent(SESSION_EVENTS.CREATED, {
    sessionId: session._id,
    programId: session.programId,
    trainerId: session.trainerId,
    roomId: session.roomId,
    actorId: userId,
    metadata: { sessionCode: session.sessionCode },
  });

  return getSessionById(session._id);
};

export const updateSession = async (id, data, userId) => {
  const session = await Session.findById(id);

  if (!session) {
    throw new ApiError(404, "Session not found");
  }

  if (session.status !== "scheduled") {
    throw new ApiError(400, "Only scheduled sessions can be edited");
  }

  const schedule = data._schedule;
  const programId = data.programId ?? session.programId;
  const trainerId = data.trainerId ?? session.trainerId;
  const secondaryTrainerIds =
    data.secondaryTrainerIds !== undefined
      ? normalizeSecondaryTrainerIds(data.secondaryTrainerIds, trainerId)
      : session.secondaryTrainerIds;
  const roomId =
    data.roomId !== undefined ? data.roomId || null : session.roomId;
  const deliveryMode = data.deliveryMode ?? session.deliveryMode;

  const sessionDate = schedule?.sessionDateUtc ?? session.sessionDate;
  const startTime = data.startTime ?? session.startTime;
  const endTime = data.endTime ?? session.endTime;

  if (schedule || data.sessionDate || data.startTime || data.endTime) {
    const availability = await checkSessionAvailability({
      programId,
      trainerId,
      roomId,
      deliveryMode,
      sessionDate,
    });

    if (!availability.allowed) {
      throw new ApiError(400, "Validation failed", availability.errors);
    }

    try {
      await assertNoConflictsForTrainers({
        sessionDate,
        startTime,
        endTime,
        trainerId,
        secondaryTrainerIds,
        roomId,
        excludeSessionId: id,
      });
    } catch (error) {
      if (error.statusCode === 409) {
        throw new ApiError(409, error.message, error.conflicts);
      }
      throw error;
    }
  }

  if (data.programId) {
    const program = await Program.findById(data.programId);
    if (!program) throw new ApiError(400, "Program not found");
    session.programId = data.programId;
    session.clientId = program.clientId;
  }

  if (data.trainerId) session.trainerId = data.trainerId;
  if (data.secondaryTrainerIds !== undefined) {
    session.secondaryTrainerIds = normalizeSecondaryTrainerIds(
      data.secondaryTrainerIds,
      session.trainerId
    );
  }
  if (data.roomId !== undefined) session.roomId = data.roomId || undefined;
  if (data.deliveryMode) session.deliveryMode = data.deliveryMode;
  if (data.topicCovered !== undefined) session.topicCovered = data.topicCovered.trim();
  if (data.meetingLink !== undefined) session.meetingLink = data.meetingLink.trim();
  if (data.notes !== undefined) session.notes = data.notes.trim();

  if (schedule) {
    session.sessionDate = schedule.sessionDateUtc;
    session.startTime = startTime.trim();
    session.endTime = endTime.trim();
    session.startAt = schedule.startAt;
    session.endAt = schedule.endAt;
    session.durationHours = schedule.durationHours;
  }

  session.updatedBy = userId;
  await session.save();

  return getSessionById(session._id);
};

export const checkAvailability = async (body, excludeSessionId) => {
  const schedule = body._schedule;
  const programId = body.programId;
  const trainerId = body.trainerId;
  const secondaryTrainerIds = normalizeSecondaryTrainerIds(
    body.secondaryTrainerIds,
    trainerId
  );
  const roomId = body.roomId || null;
  const deliveryMode = body.deliveryMode;

  const availability = await checkSessionAvailability({
    programId,
    trainerId,
    roomId,
    deliveryMode,
    sessionDate: schedule.sessionDateUtc,
  });

  let trainerAvailable = availability.allowed;
  let roomAvailable = availability.allowed;
  const messages = [...availability.errors];

  if (availability.allowed && schedule) {
    try {
      await assertNoConflictsForTrainers({
        sessionDate: schedule.sessionDateUtc,
        startTime: body.startTime,
        endTime: body.endTime,
        trainerId,
        secondaryTrainerIds,
        roomId,
        excludeSessionId,
      });
    } catch (error) {
      if (error.statusCode === 409) {
        const trainerConflict = error.conflicts?.some((c) => c.conflictType === "trainer");
        const roomConflict = error.conflicts?.some((c) => c.conflictType === "room");
        if (trainerConflict) trainerAvailable = false;
        if (roomConflict) roomAvailable = false;
        messages.push(error.message);
      }
    }
  }

  return {
    trainerAvailable,
    roomAvailable,
    allowed: trainerAvailable && roomAvailable,
    errors: messages,
    warnings: availability.warnings,
  };
};

export const updateSessionNotes = async (id, notes, userId) => {
  const session = await Session.findById(id);

  if (!session) {
    throw new ApiError(404, "Session not found");
  }

  if (!["scheduled", "completed"].includes(session.status)) {
    throw new ApiError(400, "Notes can only be updated on scheduled or completed sessions");
  }

  session.notes = notes?.trim() || "";
  session.updatedBy = userId;
  await session.save();

  return getSessionById(session._id);
};

export const completeSession = async (id, userId, { attendanceStatus } = {}) => {
  const session = await Session.findById(id);

  if (!session) {
    throw new ApiError(404, "Session not found");
  }

  if (session.status !== "scheduled") {
    throw new ApiError(400, "Only scheduled sessions can be completed");
  }

  session.status = "completed";
  session.completedBy = userId;
  session.completedAt = new Date();
  session.updatedBy = userId;

  if (attendanceStatus && ["not_marked", "marked"].includes(attendanceStatus)) {
    session.attendanceStatus = attendanceStatus;
  } else {
    session.attendanceStatus = "marked";
  }

  await session.save();

  const { syncProgramProgressFromSessions } = await import(
    "../../utils/sessionProgressUpdater.js"
  );
  await syncProgramProgressFromSessions(session.programId);

  const { syncRunbookItemsOnSessionCompleted } = await import(
    "../runbooks/runbookDeliverySync.js"
  );
  await syncRunbookItemsOnSessionCompleted(session);

  emitSessionEvent(SESSION_EVENTS.COMPLETED, {
    sessionId: session._id,
    programId: session.programId,
    trainerId: session.trainerId,
    roomId: session.roomId,
    actorId: userId,
    metadata: { sessionCode: session.sessionCode },
  });

  return getSessionById(session._id);
};

export const cancelSession = async (id, userId, { reason } = {}) => {
  const session = await Session.findById(id);

  if (!session) {
    throw new ApiError(404, "Session not found");
  }

  if (!["scheduled", "completed"].includes(session.status)) {
    throw new ApiError(400, "This session cannot be cancelled");
  }

  const wasCompleted = session.status === "completed";

  session.status = "cancelled";
  session.updatedBy = userId;
  session.cancelledAt = new Date();
  session.cancelledBy = userId;
  session.cancellationReason = reason?.trim() || "";

  await session.save();

  await logActivity({
    action: "cancel",
    entityType: "session",
    entityId: session._id,
    actorId: userId,
    metadata: {
      sessionCode: session.sessionCode,
      wasCompleted,
      reason: session.cancellationReason || null,
    },
  });

  const { syncProgramProgressFromSessions, handleProgramAfterSessionCancellation } =
    await import("../../utils/sessionProgressUpdater.js");

  if (wasCompleted) {
    await syncProgramProgressFromSessions(session.programId);
    await handleProgramAfterSessionCancellation(session.programId);
  }

  emitSessionEvent(SESSION_EVENTS.CANCELLED, {
    sessionId: session._id,
    programId: session.programId,
    trainerId: session.trainerId,
    roomId: session.roomId,
    actorId: userId,
    metadata: { wasCompleted, sessionCode: session.sessionCode },
  });

  return getSessionById(session._id);
};

export const rescheduleSession = async (id, data, userId) => {
  const session = await Session.findById(id);

  if (!session) {
    throw new ApiError(404, "Session not found");
  }

  if (session.status !== "scheduled") {
    throw new ApiError(400, "Only scheduled sessions can be rescheduled");
  }

  const schedule = data._schedule;
  if (!schedule?.valid) {
    throw new ApiError(400, "Invalid session schedule");
  }

  if (!data.rescheduleReason?.trim()) {
    throw new ApiError(400, "Reschedule reason is required");
  }

  const program = await Program.findById(session.programId);
  const roomId = data.roomId !== undefined ? data.roomId || null : session.roomId;
  const trainerId = data.trainerId ?? session.trainerId;
  const secondaryTrainerIds =
    data.secondaryTrainerIds !== undefined
      ? normalizeSecondaryTrainerIds(data.secondaryTrainerIds, trainerId)
      : session.secondaryTrainerIds;
  const deliveryMode = data.deliveryMode ?? session.deliveryMode;

  const availability = await checkSessionAvailability({
    programId: session.programId,
    trainerId,
    roomId,
    deliveryMode,
    sessionDate: schedule.sessionDateUtc,
  });

  if (!availability.allowed) {
    throw new ApiError(400, "Validation failed", availability.errors);
  }

  try {
    await assertNoConflictsForTrainers({
      sessionDate: schedule.sessionDateUtc,
      startTime: data.startTime,
      endTime: data.endTime,
      trainerId,
      secondaryTrainerIds,
      roomId,
      excludeSessionId: id,
    });
  } catch (error) {
    if (error.statusCode === 409) {
      throw new ApiError(409, error.message, error.conflicts);
    }
    throw error;
  }

  const originalSessionDate =
    session.originalSessionDate ?? session.sessionDate;
  const originalStartTime = session.originalStartTime ?? session.startTime;
  const originalEndTime = session.originalEndTime ?? session.endTime;

  const newSessionCode = await generateSessionCode();

  const newSession = await Session.create({
    sessionCode: newSessionCode,
    programId: session.programId,
    clientId: session.clientId,
    trainerId,
    secondaryTrainerIds,
    roomId: roomId || undefined,
    sessionDate: schedule.sessionDateUtc,
    startTime: data.startTime.trim(),
    endTime: data.endTime.trim(),
    startAt: schedule.startAt,
    endAt: schedule.endAt,
    durationHours: schedule.durationHours,
    deliveryMode,
    topicCovered: data.topicCovered?.trim() ?? session.topicCovered,
    meetingLink: data.meetingLink?.trim() ?? session.meetingLink,
    notes: data.notes?.trim() ?? "",
    status: "scheduled",
    attendanceStatus: "not_marked",
    attachments: [],
    rescheduledFromSessionId: session._id,
    originalSessionDate,
    originalStartTime,
    originalEndTime,
    createdBy: userId,
    updatedBy: userId,
  });

  session.status = "rescheduled";
  session.rescheduledToSessionId = newSession._id;
  session.rescheduleReason = data.rescheduleReason.trim();
  session.rescheduledAt = new Date();
  session.rescheduledBy = userId;
  session.updatedBy = userId;

  if (!session.originalSessionDate) {
    session.originalSessionDate = originalSessionDate;
    session.originalStartTime = originalStartTime;
    session.originalEndTime = originalEndTime;
  }

  await session.save();

  await logActivity({
    action: "reschedule",
    entityType: "session",
    entityId: session._id,
    actorId: userId,
    metadata: {
      fromSessionId: session._id,
      fromSessionCode: session.sessionCode,
      toSessionId: newSession._id,
      toSessionCode: newSession.sessionCode,
      rescheduleReason: session.rescheduleReason,
    },
  });

  emitSessionEvent(SESSION_EVENTS.RESCHEDULED, {
    sessionId: newSession._id,
    programId: session.programId,
    trainerId: newSession.trainerId,
    roomId: newSession.roomId,
    actorId: userId,
    metadata: {
      fromSessionId: session._id,
      fromSessionCode: session.sessionCode,
      toSessionCode: newSession.sessionCode,
    },
  });

  return {
    previousSession: await getSessionById(session._id),
    session: await getSessionById(newSession._id),
  };
};

export const getSessionArchivePreview = async (id) => {
  const session = await Session.findById(id);
  if (!session) throw new ApiError(404, "Session not found");

  const futureScheduledSessionsOnProgram = await countFutureScheduledSessionsForProgram(
    session.programId,
    { excludeSessionId: id }
  );
  const isFutureScheduled = isSessionScheduledInFuture(session);

  return {
    isFutureScheduled,
    futureScheduledSessionsOnProgram,
    requiresConfirmation:
      isFutureScheduled || futureScheduledSessionsOnProgram > 0,
  };
};

export const archiveSession = async (id, userId, { reason, confirmFutureSessions } = {}) => {
  const session = await Session.findById(id);
  if (!session) throw new ApiError(404, "Session not found");

  if (session.isArchived) {
    throw new ApiError(400, "Session is already archived");
  }

  const futureScheduledSessionsOnProgram = await countFutureScheduledSessionsForProgram(
    session.programId,
    { excludeSessionId: id }
  );
  const isFutureScheduled = isSessionScheduledInFuture(session);

  if (
    (isFutureScheduled || futureScheduledSessionsOnProgram > 0) &&
    !confirmFutureSessions
  ) {
    throw new ApiError(
      409,
      "Confirmation required: future scheduled sessions exist for this program",
      {
        requiresConfirmation: true,
        isFutureScheduled,
        futureScheduledSessionsOnProgram,
      }
    );
  }

  session.isArchived = true;
  session.archivedAt = new Date();
  session.archivedBy = userId;
  session.updatedBy = userId;
  await session.save();

  await logActivity({
    action: "archive",
    entityType: "session",
    entityId: session._id,
    actorId: userId,
    metadata: {
      sessionCode: session.sessionCode,
      reason: reason?.trim() || null,
      isFutureScheduled,
      futureScheduledSessionsOnProgram,
    },
  });

  return getSessionById(session._id);
};

export const restoreSession = async (id, userId, { reason } = {}) => {
  const session = await Session.findById(id);
  if (!session) throw new ApiError(404, "Session not found");

  if (!session.isArchived) {
    throw new ApiError(400, "Session is not archived");
  }

  session.isArchived = false;
  session.archivedAt = undefined;
  session.archivedBy = undefined;
  session.updatedBy = userId;
  await session.save();

  await logActivity({
    action: "restore",
    entityType: "session",
    entityId: session._id,
    actorId: userId,
    metadata: {
      sessionCode: session.sessionCode,
      reason: reason?.trim() || null,
    },
  });

  return getSessionById(session._id);
};
