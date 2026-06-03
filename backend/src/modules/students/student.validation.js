import mongoose from "mongoose";
import { ApiError } from "../../utils/ApiError.js";
import { STUDENT_STATUSES } from "../../models/Student.model.js";

const parsePositiveInt = (value, fallback, max) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
};

export const validateStudentId = (req, _res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new ApiError(400, "Invalid student id"));
  }
  next();
};

export const validateListStudents = (req, _res, next) => {
  req.query.page = parsePositiveInt(req.query.page, 1, 1000);
  req.query.limit = parsePositiveInt(req.query.limit, 20, 100);
  if (req.query.status && !STUDENT_STATUSES.includes(req.query.status)) {
    return next(new ApiError(400, "Invalid status filter"));
  }
  if (req.query.clientId && !mongoose.Types.ObjectId.isValid(req.query.clientId)) {
    return next(new ApiError(400, "Invalid client id"));
  }
  next();
};

const validateBody = (body, { isUpdate = false } = {}) => {
  const errors = [];
  if (!isUpdate || body.fullName !== undefined) {
    if (!body.fullName?.trim()) errors.push("Full name is required");
  }
  if (!isUpdate || body.clientId !== undefined) {
    if (!body.clientId || !mongoose.Types.ObjectId.isValid(body.clientId)) {
      errors.push("Valid client is required");
    }
  }
  if (body.programId && !mongoose.Types.ObjectId.isValid(body.programId)) {
    errors.push("Invalid program id");
  }
  if (body.status !== undefined && !STUDENT_STATUSES.includes(body.status)) {
    errors.push("Invalid status");
  }
  if (errors.length) throw new ApiError(400, "Validation failed", errors);
};

export const validateCreateStudent = (req, _res, next) => {
  try {
    validateBody(req.body);
    next();
  } catch (e) {
    next(e);
  }
};

export const validateUpdateStudent = (req, _res, next) => {
  try {
    validateBody(req.body, { isUpdate: true });
    next();
  } catch (e) {
    next(e);
  }
};

export const validateImportStudents = (req, _res, next) => {
  if (!Array.isArray(req.body.rows) || req.body.rows.length === 0) {
    return next(new ApiError(400, "Import rows are required"));
  }
  next();
};
