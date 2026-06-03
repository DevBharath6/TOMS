import mongoose from "mongoose";
import { ApiError } from "../../utils/ApiError.js";
import {
  ADVERTISEMENT_STATUSES,
  ADVERTISEMENT_TYPES,
  DISPLAY_AREAS,
} from "../../models/Advertisement.model.js";

const parsePositiveInt = (value, fallback, max) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
};

export const validateAdvertisementId = (req, _res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new ApiError(400, "Invalid advertisement id"));
  }
  next();
};

export const validateListAdvertisements = (req, _res, next) => {
  req.query.page = parsePositiveInt(req.query.page, 1, 1000);
  req.query.limit = parsePositiveInt(req.query.limit, 20, 100);
  if (req.query.status && !ADVERTISEMENT_STATUSES.includes(req.query.status)) {
    return next(new ApiError(400, "Invalid status filter"));
  }
  next();
};

const validateBody = (body, { isUpdate = false } = {}) => {
  const errors = [];
  if (!isUpdate || body.title !== undefined) {
    if (!body.title?.trim()) errors.push("Title is required");
  }
  if (!isUpdate || body.advertisementType !== undefined) {
    if (!body.advertisementType || !ADVERTISEMENT_TYPES.includes(body.advertisementType)) {
      errors.push("Valid advertisement type is required");
    }
  }
  if (body.status !== undefined && !ADVERTISEMENT_STATUSES.includes(body.status)) {
    errors.push("Invalid status");
  }
  if (body.displayArea !== undefined && !DISPLAY_AREAS.includes(body.displayArea)) {
    errors.push("Invalid display area");
  }
  if (body.ctaUrl?.trim()) {
    try {
      const u = new URL(body.ctaUrl.trim());
      if (!["http:", "https:"].includes(u.protocol)) errors.push("CTA URL must be http or https");
    } catch {
      errors.push("CTA URL must be a valid URL");
    }
  }
  if (errors.length) throw new ApiError(400, "Validation failed", errors);
};

export const validateCreateAdvertisement = (req, _res, next) => {
  try {
    validateBody(req.body, { isUpdate: false });
    next();
  } catch (e) {
    next(e);
  }
};

export const validateUpdateAdvertisement = (req, _res, next) => {
  try {
    validateBody(req.body, { isUpdate: true });
    next();
  } catch (e) {
    next(e);
  }
};
