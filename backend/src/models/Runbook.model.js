/**
 * Runbook metadata — one document per version (immutable once approved).
 */
import mongoose from "mongoose";

const RUNBOOK_STATUSES = ["draft", "in_review", "approved", "archived", "outdated"];

const TRAINING_LEVELS = ["beginner", "intermediate", "advanced"];

const analyticsSchema = new mongoose.Schema(
  {
    totalTopics: { type: Number, default: 0, min: 0 },
    completedTopics: { type: Number, default: 0, min: 0 },
    pendingTopics: { type: Number, default: 0, min: 0 },
    skippedTopics: { type: Number, default: 0, min: 0 },
    movedTopics: { type: Number, default: 0, min: 0 },
    coveragePercentage: { type: Number, default: 0, min: 0, max: 100 },
    expectedTotalHours: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const runbookSchema = new mongoose.Schema(
  {
    programId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Program",
      required: true,
      index: true,
    },
    programCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    assignedTrainerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trainer",
      required: true,
      index: true,
    },
    track: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    version: {
      type: String,
      required: true,
      trim: true,
    },
    versionNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    trainingLevel: {
      type: String,
      enum: TRAINING_LEVELS,
      required: true,
    },
    status: {
      type: String,
      enum: RUNBOOK_STATUSES,
      default: "draft",
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    reviewDate: { type: Date },
    sourceFileName: { type: String, trim: true },
    itemCount: { type: Number, default: 0, min: 0 },
    validRowCount: { type: Number, default: 0, min: 0 },
    invalidRowCount: { type: Number, default: 0, min: 0 },
    analytics: {
      type: analyticsSchema,
      default: () => ({}),
    },
    submittedAt: { type: Date },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    approvedAt: { type: Date },
    rejectionRemarks: { type: String, trim: true, maxlength: 500 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

runbookSchema.index({ programId: 1, versionNumber: 1 }, { unique: true });
runbookSchema.index({ programId: 1, status: 1 });
runbookSchema.index({ assignedTrainerId: 1, status: 1 });

const Runbook = mongoose.model("Runbook", runbookSchema);

export default Runbook;
export { RUNBOOK_STATUSES, TRAINING_LEVELS };
