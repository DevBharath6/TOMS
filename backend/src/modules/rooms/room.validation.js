import mongoose from "mongoose";
import { ApiError } from "../../utils/ApiError.js";
import { ROOM_STATUSES, ROOM_TYPES } from "../../models/Room.model.js";

const parsePositiveInt = (value, fallback, max) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
};

const normalizeFilterValue = (value) => {
  if (!value || value === "all") return "";
  return String(value).trim();
};

export const validateRoomId = (req, _res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new ApiError(400, "Invalid room id"));
  }
  next();
};

export const validateListRooms = (req, _res, next) => {
  try {
    req.query.page = parsePositiveInt(req.query.page, 1, 1000);
    req.query.limit = parsePositiveInt(req.query.limit, 10, 100);
    req.query.status = normalizeFilterValue(req.query.status);
    req.query.roomType = normalizeFilterValue(req.query.roomType);

    if (req.query.status && !ROOM_STATUSES.includes(req.query.status)) {
      throw new ApiError(400, "Invalid status filter");
    }

    if (req.query.roomType && !ROOM_TYPES.includes(req.query.roomType)) {
      throw new ApiError(400, "Invalid room type filter");
    }

    if (req.query.search) {
      req.query.search = String(req.query.search).trim();
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateRoomBody = (body, { isUpdate = false } = {}) => {
  const errors = [];

  if (!isUpdate || body.roomName !== undefined) {
    if (!body.roomName?.trim()) errors.push("Room name is required");
  }

  if (!isUpdate || body.roomType !== undefined) {
    if (!body.roomType || !ROOM_TYPES.includes(body.roomType)) {
      errors.push("Valid room type is required");
    }
  }

  if (!isUpdate || body.capacity !== undefined) {
    const capacity = Number(body.capacity);
    if (Number.isNaN(capacity) || capacity < 1) {
      errors.push("Capacity must be at least 1");
    }
  }

  if (!isUpdate || body.location !== undefined) {
    if (!body.location?.trim()) errors.push("Location is required");
  }

  if (body.status !== undefined && !ROOM_STATUSES.includes(body.status)) {
    errors.push("Invalid status value");
  }

  if (errors.length) {
    throw new ApiError(400, "Validation failed", errors);
  }
};

export const validateCreateRoom = (req, _res, next) => {
  try {
    validateRoomBody(req.body, { isUpdate: false });
    next();
  } catch (error) {
    next(error);
  }
};

export const validateUpdateRoom = (req, _res, next) => {
  try {
    validateRoomBody(req.body, { isUpdate: true });

    if (
      !req.body.roomName &&
      !req.body.roomType &&
      req.body.capacity === undefined &&
      !req.body.location &&
      req.body.status === undefined &&
      req.body.description === undefined
    ) {
      throw new ApiError(400, "At least one field is required to update");
    }

    next();
  } catch (error) {
    next(error);
  }
};
