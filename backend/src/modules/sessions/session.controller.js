import * as sessionService from "./session.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiError } from "../../utils/ApiError.js";
import { sessionIncludesTrainer } from "../../utils/trainerIds.js";

const resolveTrainerScope = async (req) => {
  if (req.user.role !== "trainer") {
    return null;
  }

  const trainerId = await sessionService.getTrainerIdForUser(req.user._id);
  if (!trainerId) {
    throw new ApiError(403, "Trainer profile not found");
  }

  return trainerId;
};

export const getSessions = asyncHandler(async (req, res) => {
  const trainerScope = await resolveTrainerScope(req);

  const data = await sessionService.getSessions({
    page: req.query.page,
    limit: req.query.limit,
    search: req.query.search,
    status: req.query.status,
    programId: req.query.programId,
    trainerId: trainerScope || req.query.trainerId,
    roomId: req.query.roomId,
    clientId: req.query.clientId,
    date: req.query.date,
    from: req.query.from,
    to: req.query.to,
    includeArchived: req.query.includeArchived,
  });

  res.status(200).json({
    success: true,
    message: "Sessions retrieved successfully",
    data,
  });
});

export const getSessionById = asyncHandler(async (req, res) => {
  const session = await sessionService.getSessionById(req.params.id);
  const trainerScope = await resolveTrainerScope(req);

  if (trainerScope && !sessionIncludesTrainer(session, trainerScope)) {
    throw new ApiError(403, "You do not have permission to view this session");
  }

  res.status(200).json({
    success: true,
    message: "Session retrieved successfully",
    data: { session },
  });
});

export const createSession = asyncHandler(async (req, res) => {
  if (req.user.role === "trainer") {
    throw new ApiError(403, "Trainers cannot create sessions");
  }

  const session = await sessionService.createSession(req.body, req.user._id);

  res.status(201).json({
    success: true,
    message: "Session created successfully",
    data: { session },
  });
});

export const updateSession = asyncHandler(async (req, res) => {
  if (req.user.role === "trainer") {
    throw new ApiError(403, "Trainers cannot edit session details. Use notes endpoint.");
  }

  const session = await sessionService.updateSession(req.params.id, req.body, req.user._id);

  res.status(200).json({
    success: true,
    message: "Session updated successfully",
    data: { session },
  });
});

export const checkAvailability = asyncHandler(async (req, res) => {
  const result = await sessionService.checkAvailability(req.body, req.body.excludeSessionId);

  res.status(200).json({
    success: true,
    message: "Availability checked",
    data: result,
  });
});

const assertTrainerOwnsSession = async (req, session) => {
  const trainerScope = await resolveTrainerScope(req);
  if (!trainerScope) return;

  if (!sessionIncludesTrainer(session, trainerScope)) {
    throw new ApiError(403, "You do not have permission to modify this session");
  }
};

export const updateSessionNotes = asyncHandler(async (req, res) => {
  const existing = await sessionService.getSessionById(req.params.id);
  await assertTrainerOwnsSession(req, existing);

  const session = await sessionService.updateSessionNotes(
    req.params.id,
    req.body.notes,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: "Session notes updated successfully",
    data: { session },
  });
});

export const completeSession = asyncHandler(async (req, res) => {
  const existing = await sessionService.getSessionById(req.params.id);
  await assertTrainerOwnsSession(req, existing);

  const session = await sessionService.completeSession(req.params.id, req.user._id, req.body);

  res.status(200).json({
    success: true,
    message: "Session completed successfully",
    data: { session },
  });
});

export const cancelSession = asyncHandler(async (req, res) => {
  if (req.user.role === "trainer") {
    throw new ApiError(403, "Trainers cannot cancel sessions");
  }

  const session = await sessionService.cancelSession(req.params.id, req.user._id, req.body);

  res.status(200).json({
    success: true,
    message: "Session cancelled successfully",
    data: { session },
  });
});

export const rescheduleSession = asyncHandler(async (req, res) => {
  if (req.user.role === "trainer") {
    throw new ApiError(403, "Trainers cannot reschedule sessions");
  }

  const result = await sessionService.rescheduleSession(req.params.id, req.body, req.user._id);

  res.status(200).json({
    success: true,
    message: "Session rescheduled successfully",
    data: result,
  });
});

export const getSessionArchivePreview = asyncHandler(async (req, res) => {
  const preview = await sessionService.getSessionArchivePreview(req.params.id);

  res.status(200).json({
    success: true,
    message: "Archive preview",
    data: preview,
  });
});

export const archiveSession = asyncHandler(async (req, res) => {
  const session = await sessionService.archiveSession(req.params.id, req.user._id, req.body);

  res.status(200).json({
    success: true,
    message: "Session archived successfully",
    data: { session },
  });
});

export const restoreSession = asyncHandler(async (req, res) => {
  const session = await sessionService.restoreSession(req.params.id, req.user._id, req.body);

  res.status(200).json({
    success: true,
    message: "Session restored successfully",
    data: { session },
  });
});
