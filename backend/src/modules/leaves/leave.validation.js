import mongoose from "mongoose";
import { ApiError } from "../../utils/ApiError.js";
import { LEAVE_TYPES, LEAVE_STATUSES } from "../../models/LeaveRequest.model.js";

const parsePositiveInt = (value, fallback, max) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
};

export const validateLeaveId = (req, _res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new ApiError(400, "Invalid leave request id"));
  }
  next();
};

export const validateListLeaves = (req, _res, next) => {
  req.query.page = parsePositiveInt(req.query.page, 1, 1000);
  req.query.limit = parsePositiveInt(req.query.limit, 20, 100);

  if (req.query.trainerId && !mongoose.Types.ObjectId.isValid(req.query.trainerId)) {
    return next(new ApiError(400, "Invalid trainer id"));
  }

  if (req.query.status && !LEAVE_STATUSES.includes(req.query.status)) {
    return next(new ApiError(400, "Invalid status filter"));
  }

  if (req.query.leaveType && !LEAVE_TYPES.includes(req.query.leaveType)) {
    return next(new ApiError(400, "Invalid leave type filter"));
  }

  next();
};

export const validateCreateLeave = (req, _res, next) => {
  try {
    const { fromDate, toDate, leaveType, reason } = req.body;

    if (!fromDate || !toDate) {
      throw new ApiError(400, "fromDate and toDate are required");
    }

    if (!leaveType || !LEAVE_TYPES.includes(leaveType)) {
      throw new ApiError(400, `leaveType must be one of: ${LEAVE_TYPES.join(", ")}`);
    }

    if (!reason?.trim()) {
      throw new ApiError(400, "Reason is required");
    }

    req.body.reason = reason.trim();
    next();
  } catch (error) {
    next(error);
  }
};

export const validateRejectLeave = (req, _res, next) => {
  if (!req.body.remarks?.trim()) {
    return next(new ApiError(400, "Rejection remarks are required"));
  }
  next();
};
