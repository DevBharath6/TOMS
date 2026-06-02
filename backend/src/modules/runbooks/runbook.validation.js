import mongoose from "mongoose";
import { ApiError } from "../../utils/ApiError.js";
import { RUNBOOK_STATUSES, TRAINING_LEVELS } from "../../models/Runbook.model.js";
import {
  RUNBOOK_ITEM_PRIORITIES,
  RUNBOOK_ITEM_STATUSES,
} from "../../models/RunbookItem.model.js";

const parsePositiveInt = (value, fallback, max) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
};

export const validateRunbookId = (req, _res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new ApiError(400, "Invalid runbook id"));
  }
  next();
};

export const validateRunbookItemId = (req, _res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.itemId)) {
    return next(new ApiError(400, "Invalid runbook item id"));
  }
  next();
};

export const validateListRunbooks = (req, _res, next) => {
  req.query.page = parsePositiveInt(req.query.page, 1, 1000);
  req.query.limit = parsePositiveInt(req.query.limit, 20, 100);

  if (req.query.programId && !mongoose.Types.ObjectId.isValid(req.query.programId)) {
    return next(new ApiError(400, "Invalid program id"));
  }

  if (req.query.assignedTrainerId && !mongoose.Types.ObjectId.isValid(req.query.assignedTrainerId)) {
    return next(new ApiError(400, "Invalid assigned trainer id"));
  }

  if (req.query.status && !RUNBOOK_STATUSES.includes(req.query.status)) {
    return next(new ApiError(400, "Invalid status filter"));
  }

  next();
};

export const validateImportRunbook = (req, _res, next) => {
  try {
    const {
      programId,
      trainingLevel,
      description,
      reviewDate,
      ownerId,
      assignedTrainerId,
      track,
      rows,
    } = req.body;

    if (!programId || !mongoose.Types.ObjectId.isValid(programId)) {
      throw new ApiError(400, "Valid program id is required");
    }

    if (!trainingLevel || !TRAINING_LEVELS.includes(trainingLevel)) {
      throw new ApiError(
        400,
        `Training level must be one of: ${TRAINING_LEVELS.join(", ")}`
      );
    }

    if (!assignedTrainerId || !mongoose.Types.ObjectId.isValid(assignedTrainerId)) {
      throw new ApiError(400, "Valid assigned trainer id is required");
    }

    if (!Array.isArray(rows) || rows.length === 0) {
      throw new ApiError(400, "At least one valid row is required");
    }

    if (ownerId && !mongoose.Types.ObjectId.isValid(ownerId)) {
      throw new ApiError(400, "Invalid owner id");
    }

    req.body = {
      programId,
      trainingLevel,
      description,
      reviewDate,
      ownerId,
      assignedTrainerId,
      track,
      rows,
      sourceFileName: req.body.sourceFileName,
    };

    next();
  } catch (error) {
    next(error);
  }
};

export const validateUpdateRunbook = (req, _res, next) => {
  if (req.body.trainingLevel && !TRAINING_LEVELS.includes(req.body.trainingLevel)) {
    return next(new ApiError(400, "Invalid training level"));
  }
  if (req.body.ownerId && !mongoose.Types.ObjectId.isValid(req.body.ownerId)) {
    return next(new ApiError(400, "Invalid owner id"));
  }
  if (
    req.body.assignedTrainerId &&
    !mongoose.Types.ObjectId.isValid(req.body.assignedTrainerId)
  ) {
    return next(new ApiError(400, "Invalid assigned trainer id"));
  }
  next();
};

export const validateUpdateRunbookItem = (req, _res, next) => {
  if (req.body.status && !RUNBOOK_ITEM_STATUSES.includes(req.body.status)) {
    return next(new ApiError(400, "Invalid item status"));
  }
  if (req.body.priority && !RUNBOOK_ITEM_PRIORITIES.includes(req.body.priority)) {
    return next(new ApiError(400, "Invalid priority"));
  }
  next();
};

export const validateAddRunbookItem = (req, _res, next) => {
  if (!req.body.topicUid?.trim()) {
    return next(new ApiError(400, "Topic UID is required"));
  }
  if (!req.body.topic?.trim()) {
    return next(new ApiError(400, "Topic is required"));
  }
  if (req.body.estimatedDurationHours === undefined) {
    return next(new ApiError(400, "Estimated duration hours is required"));
  }
  validateUpdateRunbookItem(req, _res, next);
};

export const validateReorderRunbookItems = (req, _res, next) => {
  const { orderedIds } = req.body;

  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    return next(new ApiError(400, "orderedIds array is required"));
  }

  for (const id of orderedIds) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new ApiError(400, "Invalid item id in orderedIds"));
    }
  }

  next();
};

export const validateRejectRunbook = (req, _res, next) => {
  if (!req.body.remarks?.trim()) {
    return next(new ApiError(400, "Rejection remarks are required"));
  }
  next();
};
