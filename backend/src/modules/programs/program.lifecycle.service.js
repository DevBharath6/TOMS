import Program from "../../models/Program.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { logActivity } from "../../services/activityLog.service.js";
import {
  normalizeProgramStatus,
  PROGRAM_LIFECYCLE_STATUSES,
} from "../../utils/programStatus.js";
import { countFutureScheduledSessionsForProgram } from "../../utils/sessionQueries.js";
import { getProgramById } from "./program.service.js";

const loadProgram = async (id) => {
  const program = await Program.findById(id);
  if (!program) throw new ApiError(404, "Program not found");
  return program;
};

const saveAndReturn = async (program) => {
  await program.save();
  return getProgramById(program._id);
};

export const getProgramLifecyclePreview = async (id, action) => {
  await loadProgram(id);
  const futureScheduledSessions = await countFutureScheduledSessionsForProgram(id);

  return {
    action,
    futureScheduledSessions,
    requiresConfirmation:
      action === "archive" && futureScheduledSessions > 0,
  };
};

export const activateProgram = async (id, userId, { reason } = {}) => {
  const program = await loadProgram(id);
  const current = normalizeProgramStatus(program.status);

  if (!["draft", "on_hold"].includes(current)) {
    throw new ApiError(400, `Cannot activate program from status "${current}"`);
  }

  const previousStatus = program.status;
  program.status = "active";
  await program.save();

  await logActivity({
    action: "activate",
    entityType: "program",
    entityId: program._id,
    actorId: userId,
    metadata: { previousStatus, reason: reason?.trim() || null },
  });

  return saveAndReturn(program);
};

export const holdProgram = async (id, userId, { reason } = {}) => {
  const program = await loadProgram(id);
  const current = normalizeProgramStatus(program.status);

  if (current !== "active") {
    throw new ApiError(400, "Only active programs can be placed on hold");
  }

  const previousStatus = program.status;
  program.status = "on_hold";
  await program.save();

  await logActivity({
    action: "hold",
    entityType: "program",
    entityId: program._id,
    actorId: userId,
    metadata: { previousStatus, reason: reason?.trim() || null },
  });

  return saveAndReturn(program);
};

export const completeProgram = async (id, userId, { reason } = {}) => {
  const program = await loadProgram(id);
  const current = normalizeProgramStatus(program.status);

  if (!["active", "on_hold"].includes(current)) {
    throw new ApiError(400, "Only active or on-hold programs can be completed");
  }

  const previousStatus = program.status;
  program.status = "completed";
  await program.save();

  await logActivity({
    action: "complete",
    entityType: "program",
    entityId: program._id,
    actorId: userId,
    metadata: { previousStatus, reason: reason?.trim() || null },
  });

  return saveAndReturn(program);
};

export const archiveProgram = async (id, userId, { reason, confirmFutureSessions } = {}) => {
  const program = await loadProgram(id);
  const current = normalizeProgramStatus(program.status);

  if (current === "archived") {
    throw new ApiError(400, "Program is already archived");
  }

  const futureScheduledSessions = await countFutureScheduledSessionsForProgram(id);

  if (futureScheduledSessions > 0 && !confirmFutureSessions) {
    throw new ApiError(409, "Confirmation required: program has future scheduled sessions", {
      requiresConfirmation: true,
      futureScheduledSessions,
    });
  }

  program.statusBeforeArchive = program.status;
  program.status = "archived";
  await program.save();

  await logActivity({
    action: "archive",
    entityType: "program",
    entityId: program._id,
    actorId: userId,
    metadata: {
      previousStatus: program.statusBeforeArchive,
      futureScheduledSessions,
      reason: reason?.trim() || null,
    },
  });

  return saveAndReturn(program);
};

export const restoreProgram = async (id, userId, { reason } = {}) => {
  const program = await loadProgram(id);
  const current = normalizeProgramStatus(program.status);

  if (current !== "archived") {
    throw new ApiError(400, "Only archived programs can be restored");
  }

  const restoreTo = program.statusBeforeArchive
    ? normalizeProgramStatus(program.statusBeforeArchive)
    : "active";

  const targetStatus = PROGRAM_LIFECYCLE_STATUSES.includes(restoreTo) && restoreTo !== "archived"
    ? restoreTo
    : "active";

  const previousStatus = program.status;
  program.status = targetStatus;
  program.statusBeforeArchive = undefined;
  await program.save();

  await logActivity({
    action: "restore",
    entityType: "program",
    entityId: program._id,
    actorId: userId,
    metadata: {
      previousStatus,
      restoredTo: targetStatus,
      reason: reason?.trim() || null,
    },
  });

  return saveAndReturn(program);
};
