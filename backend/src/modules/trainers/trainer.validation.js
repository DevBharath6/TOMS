import mongoose from "mongoose";
import { ApiError } from "../../utils/ApiError.js";
import {
  TRAINER_TYPES,
  AVAILABILITY_STATUSES,
} from "../../models/Trainer.model.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const parsePositiveInt = (value, fallback, max) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) {
    return fallback;
  }
  return Math.min(parsed, max);
};

const parseSkills = (skills) => {
  if (skills === undefined || skills === null) {
    return undefined;
  }

  if (Array.isArray(skills)) {
    return skills.map((s) => String(s).trim()).filter(Boolean);
  }

  if (typeof skills === "string") {
    return skills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  return [];
};

export const validateTrainerId = (req, _res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next(new ApiError(400, "Invalid trainer id"));
  }

  next();
};

const normalizeFilterValue = (value) => {
  if (value === undefined || value === null) {
    return "";
  }

  const normalized = String(value).trim();

  if (!normalized || normalized === "all") {
    return "";
  }

  return normalized;
};

export const validateListTrainers = (req, _res, next) => {
  try {
    req.query.page = parsePositiveInt(req.query.page, 1, 1000);
    req.query.limit = parsePositiveInt(req.query.limit, 10, 100);

    req.query.trainerType = normalizeFilterValue(req.query.trainerType);
    req.query.availabilityStatus = normalizeFilterValue(req.query.availabilityStatus);

    if (req.query.trainerType && !TRAINER_TYPES.includes(req.query.trainerType)) {
      throw new ApiError(400, "Invalid trainer type filter");
    }

    if (
      req.query.availabilityStatus &&
      !AVAILABILITY_STATUSES.includes(req.query.availabilityStatus)
    ) {
      throw new ApiError(400, "Invalid availability status filter");
    }

    if (req.query.search) {
      req.query.search = String(req.query.search).trim();
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateTrainerBody = (body, { isUpdate = false } = {}) => {
  const errors = [];

  if (!isUpdate || body.fullName !== undefined) {
    if (!body.fullName?.trim()) {
      errors.push("Full name is required");
    }
  }

  if (!isUpdate || body.email !== undefined) {
    const email = body.email?.trim();
    if (!email) {
      errors.push("Email is required");
    } else if (!EMAIL_REGEX.test(email)) {
      errors.push("Please provide a valid email");
    }
  }

  if (body.trainerType !== undefined && !TRAINER_TYPES.includes(body.trainerType)) {
    errors.push("Invalid trainer type");
  }

  if (
    body.availabilityStatus !== undefined &&
    !AVAILABILITY_STATUSES.includes(body.availabilityStatus)
  ) {
    errors.push("Invalid availability status");
  }

  if (body.experience !== undefined && body.experience !== null && body.experience !== "") {
    const exp = Number(body.experience);
    if (Number.isNaN(exp) || exp < 0) {
      errors.push("Experience must be a non-negative number");
    }
  }

  if (errors.length) {
    throw new ApiError(400, "Validation failed", errors);
  }

  if (body.skills !== undefined) {
    body.skills = parseSkills(body.skills);
  }

  if (body.experience === "" || body.experience === null) {
    body.experience = undefined;
  } else if (body.experience !== undefined) {
    body.experience = Number(body.experience);
  }
};

export const validateCreateTrainer = (req, _res, next) => {
  try {
    validateTrainerBody(req.body, { isUpdate: false });

    if (!req.body.trainerType) {
      req.body.trainerType = "full_time";
    }

    if (!req.body.availabilityStatus) {
      req.body.availabilityStatus = "available";
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const validateUpdateTrainer = (req, _res, next) => {
  try {
    validateTrainerBody(req.body, { isUpdate: true });

    const hasField =
      req.body.fullName !== undefined ||
      req.body.email !== undefined ||
      req.body.phone !== undefined ||
      req.body.alternatePhone !== undefined ||
      req.body.trainerType !== undefined ||
      req.body.skills !== undefined ||
      req.body.experience !== undefined ||
      req.body.availabilityStatus !== undefined ||
      req.body.notes !== undefined ||
      req.body.employeeId !== undefined;

    if (!hasField) {
      throw new ApiError(400, "At least one field is required to update");
    }

    next();
  } catch (error) {
    next(error);
  }
};
