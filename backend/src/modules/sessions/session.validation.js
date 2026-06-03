import mongoose from "mongoose";
import { ApiError } from "../../utils/ApiError.js";
import {
  ATTENDANCE_STATUSES,
  DELIVERY_MODES,
  SESSION_STATUSES,
} from "../../models/Session.model.js";
import { validateSessionTimes } from "../../utils/sessionTime.js";

const parsePositiveInt = (value, fallback, max) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
};

const normalizeFilterValue = (value) => {
  if (!value || value === "all") return "";
  return String(value).trim();
};

export const validateSessionId = (req, _res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new ApiError(400, "Invalid session id"));
  }
  next();
};

export const validateListSessions = (req, _res, next) => {
  try {
    req.query.page = parsePositiveInt(req.query.page, 1, 1000);
    req.query.limit = parsePositiveInt(req.query.limit, 10, 100);

    ["programId", "trainerId", "roomId", "clientId"].forEach((key) => {
      if (req.query[key] && !mongoose.Types.ObjectId.isValid(req.query[key])) {
        throw new ApiError(400, `Invalid ${key} filter`);
      }
    });

    req.query.status = normalizeFilterValue(req.query.status);
    if (req.query.status && !SESSION_STATUSES.includes(req.query.status)) {
      throw new ApiError(400, "Invalid status filter");
    }

    req.query.includeArchived = req.query.includeArchived === "true";

    if (req.query.search) {
      req.query.search = String(req.query.search).trim();
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateScheduleFields = (body, { isUpdate = false } = {}) => {
  const errors = [];

  if (!isUpdate || body.programId !== undefined) {
    if (!body.programId || !mongoose.Types.ObjectId.isValid(body.programId)) {
      errors.push("Valid program is required");
    }
  }

  if (!isUpdate || body.trainerId !== undefined) {
    if (!body.trainerId || !mongoose.Types.ObjectId.isValid(body.trainerId)) {
      errors.push("Valid trainer is required");
    }
  }

  if (body.secondaryTrainerIds !== undefined) {
    if (!Array.isArray(body.secondaryTrainerIds)) {
      errors.push("secondaryTrainerIds must be an array");
    } else {
      for (const id of body.secondaryTrainerIds) {
        if (!mongoose.Types.ObjectId.isValid(id)) {
          errors.push("Invalid secondary trainer id");
          break;
        }
      }
      const primary = body.trainerId;
      if (
        primary &&
        body.secondaryTrainerIds.some((id) => id?.toString() === primary?.toString())
      ) {
        errors.push("Primary trainer cannot also be a secondary trainer");
      }
    }
  }

  if (body.roomId !== undefined && body.roomId !== null && body.roomId !== "") {
    if (!mongoose.Types.ObjectId.isValid(body.roomId)) {
      errors.push("Invalid room id");
    }
  }

  if (body.deliveryMode !== undefined && !DELIVERY_MODES.includes(body.deliveryMode)) {
    errors.push("Invalid delivery mode");
  }

  const hasSchedule =
    body.sessionDate !== undefined ||
    body.startTime !== undefined ||
    body.endTime !== undefined;

  if (hasSchedule) {
    if (!body.sessionDate || !body.startTime || !body.endTime) {
      errors.push("sessionDate, startTime, and endTime must be provided together");
    } else {
      const timeCheck = validateSessionTimes({
        sessionDate: body.sessionDate,
        startTime: body.startTime,
        endTime: body.endTime,
      });

      if (!timeCheck.valid) {
        errors.push(...timeCheck.errors);
      } else {
        body._schedule = timeCheck;
      }
    }
  } else if (!isUpdate) {
    const timeCheck = validateSessionTimes({
      sessionDate: body.sessionDate,
      startTime: body.startTime,
      endTime: body.endTime,
    });

    if (!timeCheck.valid) {
      errors.push(...timeCheck.errors);
    } else {
      body._schedule = timeCheck;
    }
  }

  if (body.attendanceStatus !== undefined && !ATTENDANCE_STATUSES.includes(body.attendanceStatus)) {
    errors.push("Invalid attendance status");
  }

  if (errors.length) {
    throw new ApiError(400, "Validation failed", errors);
  }
};

export const validateCreateSession = (req, _res, next) => {
  try {
    validateScheduleFields(req.body, { isUpdate: false });

    if (!req.body.deliveryMode) {
      throw new ApiError(400, "Validation failed", ["Delivery mode is required"]);
    }

    if (
      req.body.runbookItemId !== undefined &&
      req.body.runbookItemId !== null &&
      req.body.runbookItemId !== "" &&
      !mongoose.Types.ObjectId.isValid(req.body.runbookItemId)
    ) {
      throw new ApiError(400, "Validation failed", ["Invalid runbook item id"]);
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const validateUpdateSession = (req, _res, next) => {
  try {
    if (req.body.status !== undefined) {
      throw new ApiError(400, "Use dedicated endpoints to change session status");
    }

    validateScheduleFields(req.body, { isUpdate: true });

    const hasField =
      req.body.programId ||
      req.body.trainerId ||
      req.body.roomId !== undefined ||
      req.body.deliveryMode ||
      req.body.sessionDate ||
      req.body.startTime ||
      req.body.endTime ||
      req.body.topicCovered !== undefined ||
      req.body.meetingLink !== undefined ||
      req.body.notes !== undefined;

    if (!hasField) {
      throw new ApiError(400, "At least one field is required to update");
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const validateCompleteSession = (req, _res, next) => {
  if (
    req.body.attendanceStatus !== undefined &&
    !ATTENDANCE_STATUSES.includes(req.body.attendanceStatus)
  ) {
    return next(new ApiError(400, "Invalid attendance status"));
  }
  next();
};

export const validateCancelSession = (req, _res, next) => {
  if (req.body.reason !== undefined) {
    req.body.reason = String(req.body.reason).trim();
  }
  next();
};

export const validateSessionLifecycleBody = (req, _res, next) => {
  if (req.body.reason !== undefined) {
    req.body.reason = String(req.body.reason).trim();
  }
  if (req.body.confirmFutureSessions !== undefined) {
    req.body.confirmFutureSessions = Boolean(req.body.confirmFutureSessions);
  }
  next();
};

export const validateRescheduleSession = (req, _res, next) => {
  try {
    if (!req.body.rescheduleReason?.trim()) {
      throw new ApiError(400, "Reschedule reason is required");
    }

    validateScheduleFields(req.body, { isUpdate: false });

    if (!req.body.sessionDate || !req.body.startTime || !req.body.endTime) {
      throw new ApiError(400, "sessionDate, startTime, and endTime are required");
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const validateSessionNotes = (req, _res, next) => {
  if (req.body.notes === undefined) {
    return next(new ApiError(400, "Notes field is required"));
  }
  req.body.notes = String(req.body.notes);
  next();
};

export const validateCheckAvailability = (req, _res, next) => {
  try {
    const { programId, trainerId, roomId, deliveryMode, sessionDate, startTime, endTime } =
      req.body;

    if (!programId || !mongoose.Types.ObjectId.isValid(programId)) {
      throw new ApiError(400, "Valid program id is required");
    }

    if (!trainerId || !mongoose.Types.ObjectId.isValid(trainerId)) {
      throw new ApiError(400, "Valid trainer id is required");
    }

    if (roomId && !mongoose.Types.ObjectId.isValid(roomId)) {
      throw new ApiError(400, "Invalid room id");
    }

    if (deliveryMode && !DELIVERY_MODES.includes(deliveryMode)) {
      throw new ApiError(400, "Invalid delivery mode");
    }

    const timeCheck = validateSessionTimes({ sessionDate, startTime, endTime });
    if (!timeCheck.valid) {
      throw new ApiError(400, "Validation failed", timeCheck.errors);
    }

    req.body._schedule = timeCheck;
    next();
  } catch (error) {
    next(error);
  }
};
