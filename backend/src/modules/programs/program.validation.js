import mongoose from "mongoose";
import { ApiError } from "../../utils/ApiError.js";
import { validateCommunityLinks } from "../../utils/communityLinks.js";
import {
  PROGRAM_MODES,
  PROGRAM_STATUSES,
  DELIVERY_UNITS,
  SESSION_FREQUENCIES,
} from "../../models/Program.model.js";

const parsePositiveInt = (value, fallback, max) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
};

const normalizeFilterValue = (value) => {
  if (!value || value === "all") return "";
  return String(value).trim();
};

const parseDateArray = (dates) => {
  if (!dates) return [];
  if (!Array.isArray(dates)) return [];
  return dates
    .filter(Boolean)
    .map((d) => new Date(d))
    .filter((d) => !Number.isNaN(d.getTime()));
};

const validateWorkingDays = (workingDays, errors) => {
  if (workingDays === undefined) return;

  if (typeof workingDays !== "object" || workingDays === null) {
    errors.push("Working days must be an object");
    return;
  }

  const dayKeys = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ];

  const hasActiveDay = dayKeys.some((key) => workingDays[key] === true);

  if (!hasActiveDay) {
    errors.push("At least one working day must be enabled");
  }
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
    req.query.status = normalizeFilterValue(req.query.status);

    if (req.query.status && !PROGRAM_STATUSES.includes(req.query.status)) {
      throw new ApiError(400, "Invalid status filter");
    }

    if (req.query.clientId && !mongoose.Types.ObjectId.isValid(req.query.clientId)) {
      throw new ApiError(400, "Invalid client id filter");
    }

    req.query.includeArchived = req.query.includeArchived === "true";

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

  const deliveryUnit = body.deliveryUnit || "hours";

  if (body.deliveryUnit !== undefined && !DELIVERY_UNITS.includes(body.deliveryUnit)) {
    errors.push("Invalid delivery unit");
  }

  if (!isUpdate || body.commitmentValue !== undefined) {
    const commitment = Number(body.commitmentValue ?? body.committedHours);
    if (Number.isNaN(commitment) || commitment <= 0) {
      errors.push("Commitment value must be greater than zero");
    }
  }

  const requiresDailyAllocation = deliveryUnit !== "months";

  if (requiresDailyAllocation) {
    if (!isUpdate) {
      const allocation = Number(body.dailyAllocation);
      if (Number.isNaN(allocation) || allocation <= 0) {
        errors.push(
          "Daily allocation is required for hours- and days-based programs and must be greater than zero"
        );
      }
    } else if (body.dailyAllocation !== undefined) {
      const allocation = Number(body.dailyAllocation);
      if (Number.isNaN(allocation) || allocation <= 0) {
        errors.push("Daily allocation must be greater than zero");
      }
    }
  }

  if (body.sessionFrequency !== undefined && !SESSION_FREQUENCIES.includes(body.sessionFrequency)) {
    errors.push("Invalid session frequency");
  }

  validateWorkingDays(body.workingDays, errors);

  if (body.startDate && body.endDate) {
    const start = new Date(body.startDate);
    const end = new Date(body.endDate);
    if (end < start) errors.push("End date must be on or after start date");
  }

  if (
    body.primaryTrainerId !== undefined &&
    body.primaryTrainerId !== null &&
    body.primaryTrainerId !== ""
  ) {
    if (!mongoose.Types.ObjectId.isValid(body.primaryTrainerId)) {
      errors.push("Invalid primary trainer");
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
      if (
        body.primaryTrainerId &&
        body.secondaryTrainerIds.some(
          (id) => id?.toString() === body.primaryTrainerId?.toString()
        )
      ) {
        errors.push("Primary trainer cannot also be listed as a secondary trainer");
      }
    }
  }

  const writableStatuses = [
    "draft",
    "active",
    "on_hold",
    "completed",
    "planned",
    "in_progress",
    "delayed",
  ];

  if (body.status !== undefined && !writableStatuses.includes(body.status)) {
    errors.push("Invalid status value");
  }

  if (body.communityLinks !== undefined) {
    errors.push(...validateCommunityLinks(body.communityLinks));
  }

  if (errors.length) {
    throw new ApiError(400, "Validation failed", errors);
  }

  if (body.holidayDates !== undefined) {
    body.holidayDates = parseDateArray(body.holidayDates);
  }
  if (body.clientHolidayDates !== undefined) {
    body.clientHolidayDates = parseDateArray(body.clientHolidayDates);
  }
  if (body.trainerLeaveDates !== undefined) {
    body.trainerLeaveDates = parseDateArray(body.trainerLeaveDates);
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

export const validateCalculatePlan = (req, _res, next) => {
  try {
    const { deliveryUnit, commitmentValue, startDate, dailyAllocation } = req.body;

    if (!deliveryUnit || !DELIVERY_UNITS.includes(deliveryUnit)) {
      throw new ApiError(400, "Valid delivery unit is required");
    }

    if (!startDate) {
      throw new ApiError(400, "Start date is required");
    }

    const commitment = Number(commitmentValue);
    if (Number.isNaN(commitment) || commitment <= 0) {
      throw new ApiError(400, "Commitment value must be greater than zero");
    }

    if (deliveryUnit !== "months") {
      const allocation = Number(dailyAllocation);
      if (Number.isNaN(allocation) || allocation <= 0) {
        throw new ApiError(400, "Daily allocation must be greater than zero");
      }
    }

    if (req.body.workingDays) {
      const errors = [];
      validateWorkingDays(req.body.workingDays, errors);
      if (errors.length) throw new ApiError(400, "Validation failed", errors);
    }

    next();
  } catch (error) {
    next(error);
  }
};
