import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError.js";
import env from "../config/env.js";

const handleMongooseCastError = (err) => {
  const message = `Invalid ${err.path}: ${err.value}`;
  return new ApiError(400, message);
};

const handleMongooseValidationError = (err) => {
  const errors = Object.values(err.errors).map((e) => e.message);
  return new ApiError(400, "Validation failed", errors);
};

const handleDuplicateKeyError = (err) => {
  const field = Object.keys(err.keyValue || {})[0] || "field";
  return new ApiError(409, `${field} already exists`);
};

const normalizeError = (err) => {
  if (err instanceof ApiError) {
    return err;
  }

  if (err instanceof mongoose.Error.CastError) {
    return handleMongooseCastError(err);
  }

  if (err instanceof mongoose.Error.ValidationError) {
    return handleMongooseValidationError(err);
  }

  if (err.code === 11000) {
    return handleDuplicateKeyError(err);
  }

  return new ApiError(500, err.message || "Internal server error");
};

export const notFoundHandler = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

export const errorHandler = (err, _req, res, _next) => {
  const error = normalizeError(err);
  const statusCode = error.statusCode || 500;

  if (!error.isOperational && env.isDevelopment) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message: error.message,
    errors: error.errors?.length ? error.errors : [],
    ...(error.data && { data: error.data }),
    ...(env.isDevelopment && !error.isOperational && { stack: err.stack }),
  });
};
