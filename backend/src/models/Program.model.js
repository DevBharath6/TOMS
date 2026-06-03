/**
 * Program model — central business entity with planning & progress tracking.
 * @see docs/DATABASE_SCHEMA_v1.md
 */
import mongoose from "mongoose";
import { DEFAULT_WORKING_DAYS } from "../utils/programCalculator.js";

const PROGRAM_MODES = ["online", "offline", "hybrid"];
const DELIVERY_UNITS = ["hours", "days", "months"];
const SESSION_FREQUENCIES = ["daily", "weekdays", "alternate_days", "custom"];
const PROGRAM_STATUSES = [
  "draft",
  "active",
  "on_hold",
  "completed",
  "archived",
  // Legacy — accepted on read/write migration paths
  "planned",
  "in_progress",
  "delayed",
  "cancelled",
  "upcoming",
  "running",
  "paused",
];
const PROGRAM_HEALTH = ["healthy", "at_risk", "delayed"];

const communityLinksSchema = new mongoose.Schema(
  {
    whatsapp: { type: String, trim: true, default: "" },
    telegram: { type: String, trim: true, default: "" },
    discord: { type: String, trim: true, default: "" },
    communityUrl: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const workingDaysSchema = new mongoose.Schema(
  {
    monday: { type: Boolean, default: true },
    tuesday: { type: Boolean, default: true },
    wednesday: { type: Boolean, default: true },
    thursday: { type: Boolean, default: true },
    friday: { type: Boolean, default: true },
    saturday: { type: Boolean, default: true },
    sunday: { type: Boolean, default: false },
  },
  { _id: false }
);

const programSchema = new mongoose.Schema(
  {
    programCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: [true, "Client is required"],
    },
    programName: {
      type: String,
      required: [true, "Program name is required"],
      trim: true,
      maxlength: [200, "Program name cannot exceed 200 characters"],
    },
    skillset: {
      type: String,
      required: [true, "Skillset is required"],
      trim: true,
      maxlength: [150, "Skillset cannot exceed 150 characters"],
    },
    mode: {
      type: String,
      enum: {
        values: PROGRAM_MODES,
        message: `Mode must be one of: ${PROGRAM_MODES.join(", ")}`,
      },
      required: [true, "Mode is required"],
    },
    studentCount: {
      type: Number,
      required: [true, "Student count is required"],
      min: [1, "Student count must be at least 1"],
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },
    endDate: {
      type: Date,
      required: [true, "End date is required"],
    },

    deliveryUnit: {
      type: String,
      enum: DELIVERY_UNITS,
      default: "hours",
    },
    commitmentValue: {
      type: Number,
      min: [0.01, "Commitment must be greater than zero"],
    },
    dailyAllocation: {
      type: Number,
      min: [0.01, "Daily allocation must be greater than zero"],
      default: 1,
    },
    sessionFrequency: {
      type: String,
      enum: SESSION_FREQUENCIES,
      default: "daily",
    },
    workingDays: {
      type: workingDaysSchema,
      default: () => ({ ...DEFAULT_WORKING_DAYS }),
    },
    holidayDates: [{ type: Date }],
    clientHolidayDates: [{ type: Date }],
    trainerLeaveDates: [{ type: Date }],

    committedHours: {
      type: Number,
      min: 0,
    },
    completedHours: {
      type: Number,
      default: 0,
      min: 0,
    },
    remainingHours: {
      type: Number,
      default: 0,
      min: 0,
    },
    completedValue: {
      type: Number,
      default: 0,
      min: 0,
    },
    remainingValue: {
      type: Number,
      default: 0,
      min: 0,
    },
    progressPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    estimatedCompletionDate: { type: Date },
    estimatedWorkingDays: { type: Number, min: 0 },

    programHealth: {
      type: String,
      enum: PROGRAM_HEALTH,
      default: "healthy",
    },

    primaryTrainerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trainer",
    },
    trainerIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Trainer",
      },
    ],
    /** Co-trainers excluding primaryTrainerId. */
    secondaryTrainerIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Trainer",
      },
    ],
    status: {
      type: String,
      enum: {
        values: PROGRAM_STATUSES,
        message: `Status must be one of: ${PROGRAM_STATUSES.join(", ")}`,
      },
      default: "draft",
    },
    statusBeforeArchive: {
      type: String,
      trim: true,
    },
    bannerUrl: {
      type: String,
      trim: true,
      default: "",
    },
    bannerPublicId: {
      type: String,
      trim: true,
      default: "",
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: [1000, "Remarks cannot exceed 1000 characters"],
    },
    communityLinks: {
      type: communityLinksSchema,
      default: () => ({}),
    },
    activeRunbookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Runbook",
    },
    activeRunbookVersion: {
      type: String,
      trim: true,
    },
    runbookLastUpdatedAt: { type: Date },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

programSchema.index({ clientId: 1 });
programSchema.index({ status: 1 });
programSchema.index({ programHealth: 1 });
programSchema.index({ primaryTrainerId: 1 });
programSchema.index({ programName: 1 });
programSchema.index({ deliveryUnit: 1 });

const Program = mongoose.model("Program", programSchema);

export default Program;
export {
  PROGRAM_MODES,
  DELIVERY_UNITS,
  SESSION_FREQUENCIES,
  PROGRAM_STATUSES,
  PROGRAM_HEALTH,
};
