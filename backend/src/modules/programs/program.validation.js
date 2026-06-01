import mongoose from "mongoose";
import { ApiError } from "../../utils/ApiError.js";
import { PROGRAM_MODES, PROGRAM_STATUSES } from "../../models/Program.model.js";

const parsePositiveInt = (value, fallback, max) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
};

export const validateProgramId = (req, _res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new ApiError(400, "Invalid program id"));
  }
  next();
};

export const validateListPrograms = (req, _res, next) => {
  try {
    req.query.page = parsePositiveInt(req.query.page, 1, 1000);
    req.query.limit = parsePositiveInt(req.query.limit, 10, 100);

    if (req.query.status && !PROGRAM_STATUSES.includes(req.query.status)) {
      throw new ApiError(400, "Invalid status filter");
    }

    if (req.query.clientId && !mongoose.Types.ObjectId.isValid(req.query.clientId)) {
      throw new ApiError(400, "Invalid client id filter");
    }

    if (req.query.trainerId && !mongoose.Types.ObjectId.isValid(req.query.trainerId)) {
      throw new ApiError(400, "Invalid trainer id filter");
    }

    if (req.query.search) {
      req.query.search = String(req.query.search).trim();
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateProgramBody = (body, { isUpdate = false } = {}) => {
  const errors = [];

  if (!isUpdate || body.programName !== undefined) {
    if (!body.programName?.trim()) errors.push("Program name is required");
  }

  if (!isUpdate || body.clientId !== undefined) {
    if (!body.clientId || !mongoose.Types.ObjectId.isValid(body.clientId)) {
      errors.push("Valid client is required");
    }
  }

  if (!isUpdate || body.skillset !== undefined) {
    if (!body.skillset?.trim()) errors.push("Skillset is required");
  }

  if (!isUpdate || body.mode !== undefined) {
    if (!body.mode || !PROGRAM_MODES.includes(body.mode)) {
      errors.push("Valid mode is required");
    }
  }

  if (!isUpdate || body.studentCount !== undefined) {
    const count = Number(body.studentCount);
    if (Number.isNaN(count) || count < 1) errors.push("Student count must be at least 1");
  }

  if (!isUpdate || body.startDate !== undefined) {
    if (!body.startDate) errors.push("Start date is required");
  }

  if (!isUpdate || body.endDate !== undefined) {
    if (!body.endDate) errors.push("End date is required");
  }

  if (body.startDate && body.endDate) {
    const start = new Date(body.startDate);
    const end = new Date(body.endDate);
    if (end < start) errors.push("End date must be on or after start date");
  }

  if (!isUpdate || body.committedHours !== undefined) {
    const hours = Number(body.committedHours);
    if (Number.isNaN(hours) || hours < 1) errors.push("Committed hours must be at least 1");
  }

  if (body.primaryTrainerId !== undefined && body.primaryTrainerId !== null && body.primaryTrainerId !== "") {
    if (!mongoose.Types.ObjectId.isValid(body.primaryTrainerId)) {
      errors.push("Invalid primary trainer");
    }
  }

  if (body.status !== undefined && !PROGRAM_STATUSES.includes(body.status)) {
    errors.push("Invalid status value");
  }

  if (errors.length) {
    throw new ApiError(400, "Validation failed", errors);
  }
};

export const validateCreateProgram = (req, _res, next) => {
  try {
    validateProgramBody(req.body, { isUpdate: false });
    next();
  } catch (error) {
    next(error);
  }
};

export const validateUpdateProgram = (req, _res, next) => {
  try {
    validateProgramBody(req.body, { isUpdate: true });
    next();
  } catch (error) {
    next(error);
  }
};

export const validateAssignTrainer = (req, _res, next) => {
  if (!req.body.trainerId || !mongoose.Types.ObjectId.isValid(req.body.trainerId)) {
    return next(new ApiError(400, "Valid trainer id is required"));
  }
  next();
};
