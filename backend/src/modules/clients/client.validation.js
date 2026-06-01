import mongoose from "mongoose";
import { ApiError } from "../../utils/ApiError.js";
import { CLIENT_STATUSES } from "../../models/Client.model.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const parsePositiveInt = (value, fallback, max) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) {
    return fallback;
  }
  return Math.min(parsed, max);
};

export const validateClientId = (req, _res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next(new ApiError(400, "Invalid client id"));
  }

  next();
};

export const validateListClients = (req, _res, next) => {
  try {
    req.query.page = parsePositiveInt(req.query.page, 1, 1000);
    req.query.limit = parsePositiveInt(req.query.limit, 10, 100);

    if (req.query.status && !CLIENT_STATUSES.includes(req.query.status)) {
      throw new ApiError(400, "Invalid status filter");
    }

    if (req.query.search) {
      req.query.search = String(req.query.search).trim();
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateClientBody = (body, { isUpdate = false } = {}) => {
  const errors = [];

  if (!isUpdate || body.clientName !== undefined) {
    if (!body.clientName?.trim()) {
      errors.push("Client name is required");
    }
  }

  if (!isUpdate || body.location !== undefined) {
    if (!body.location?.trim()) {
      errors.push("Location is required");
    }
  }

  if (!isUpdate || body.coordinatorName !== undefined) {
    if (!body.coordinatorName?.trim()) {
      errors.push("Coordinator name is required");
    }
  }

  if (!isUpdate || body.coordinatorEmail !== undefined) {
    const email = body.coordinatorEmail?.trim();
    if (!email) {
      errors.push("Coordinator email is required");
    } else if (!EMAIL_REGEX.test(email)) {
      errors.push("Please provide a valid coordinator email");
    }
  }

  if (!isUpdate || body.coordinatorPhone !== undefined) {
    if (!body.coordinatorPhone?.trim()) {
      errors.push("Coordinator phone is required");
    }
  }

  if (body.status !== undefined && !CLIENT_STATUSES.includes(body.status)) {
    errors.push("Invalid status value");
  }

  if (errors.length) {
    throw new ApiError(400, "Validation failed", errors);
  }
};

export const validateCreateClient = (req, _res, next) => {
  try {
    validateClientBody(req.body, { isUpdate: false });
    next();
  } catch (error) {
    next(error);
  }
};

export const validateUpdateClient = (req, _res, next) => {
  try {
    validateClientBody(req.body, { isUpdate: true });

    if (
      !req.body.clientName &&
      !req.body.location &&
      !req.body.coordinatorName &&
      !req.body.coordinatorEmail &&
      !req.body.coordinatorPhone &&
      req.body.status === undefined &&
      req.body.notes === undefined
    ) {
      throw new ApiError(400, "At least one field is required to update");
    }

    next();
  } catch (error) {
    next(error);
  }
};
