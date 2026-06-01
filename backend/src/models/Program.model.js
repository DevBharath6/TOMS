/**
 * Program model — central business entity.
 * @see docs/DATABASE_SCHEMA_v1.md
 */
import mongoose from "mongoose";

const PROGRAM_MODES = ["online", "offline", "hybrid"];
const PROGRAM_STATUSES = ["upcoming", "running", "completed", "paused", "cancelled"];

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
    committedHours: {
      type: Number,
      required: [true, "Committed hours is required"],
      min: [1, "Committed hours must be at least 1"],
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
    status: {
      type: String,
      enum: {
        values: PROGRAM_STATUSES,
        message: `Status must be one of: ${PROGRAM_STATUSES.join(", ")}`,
      },
      default: "upcoming",
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: [1000, "Remarks cannot exceed 1000 characters"],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

programSchema.index({ clientId: 1 });
programSchema.index({ status: 1 });
programSchema.index({ primaryTrainerId: 1 });
programSchema.index({ programName: 1 });

const Program = mongoose.model("Program", programSchema);

export default Program;
export { PROGRAM_MODES, PROGRAM_STATUSES };
