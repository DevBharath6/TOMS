/**
 * Runbook row — imported from Excel or edited online.
 */
import mongoose from "mongoose";

const RUNBOOK_ITEM_STATUSES = [
  "planned",
  "in_progress",
  "completed",
  "skipped",
  "moved",
];

const RUNBOOK_ITEM_PRIORITIES = ["high", "medium", "low"];

const runbookItemSchema = new mongoose.Schema(
  {
    runbookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Runbook",
      required: true,
      index: true,
    },
    programId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Program",
      required: true,
      index: true,
    },
    rowNumber: { type: Number, required: true, min: 1 },
    sortOrder: { type: Number, required: true, min: 0 },
    day: { type: Number, min: 0 },
    track: { type: String, trim: true, maxlength: 200 },
    module: { type: String, trim: true, maxlength: 300 },
    section: { type: String, trim: true, maxlength: 300 },
    topicUid: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 50,
    },
    topic: { type: String, required: true, trim: true, maxlength: 500 },
    detailedSubTopics: { type: String, trim: true, maxlength: 2000 },
    learningOutcome: { type: String, trim: true, maxlength: 2000 },
    toolsSoftware: { type: String, trim: true, maxlength: 500 },
    estimatedDurationHours: {
      type: Number,
      required: true,
      min: 0.01,
      max: 24,
    },
    sessionType: { type: String, trim: true, maxlength: 100 },
    prerequisites: { type: String, trim: true, maxlength: 1000 },
    practiceTask: { type: String, trim: true, maxlength: 2000 },
    assignment: { type: String, trim: true, maxlength: 2000 },
    projectActivity: { type: String, trim: true, maxlength: 2000 },
    referenceMaterial: { type: String, trim: true, maxlength: 2000 },
    assignee: { type: String, trim: true, maxlength: 200 },
    priority: {
      type: String,
      enum: RUNBOOK_ITEM_PRIORITIES,
    },
    dependsOn: { type: String, trim: true, maxlength: 300 },
    plannedDate: { type: Date },
    actualDate: { type: Date },
    status: {
      type: String,
      enum: RUNBOOK_ITEM_STATUSES,
      default: "planned",
    },
    remarks: { type: String, trim: true, maxlength: 1000 },
    sessionGenerated: {
      type: Boolean,
      default: false,
    },
    sessionGenerationStatus: {
      type: String,
      default: "not_generated",
    },
    linkedSessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
    },
  },
  { timestamps: true }
);

runbookItemSchema.index({ runbookId: 1, sortOrder: 1 });
runbookItemSchema.index({ runbookId: 1, topicUid: 1 }, { unique: true });
runbookItemSchema.index({ linkedSessionId: 1 });

const RunbookItem = mongoose.model("RunbookItem", runbookItemSchema);

export default RunbookItem;
export { RUNBOOK_ITEM_STATUSES, RUNBOOK_ITEM_PRIORITIES };
