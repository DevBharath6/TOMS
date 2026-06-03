/**
 * Activity audit trail for lifecycle actions.
 */
import mongoose from "mongoose";

export const ACTIVITY_ACTIONS = [
  "archive",
  "restore",
  "deactivate",
  "reactivate",
  "cancel",
  "reschedule",
  "activate",
  "hold",
  "complete",
  "create",
  "update",
  "import",
];

export const ACTIVITY_ENTITY_TYPES = [
  "program",
  "session",
  "trainer",
  "user",
  "advertisement",
  "student",
];

const activityLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: ACTIVITY_ACTIONS,
      required: true,
    },
    entityType: {
      type: String,
      enum: ACTIVITY_ENTITY_TYPES,
      required: true,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

activityLogSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });
activityLogSchema.index({ action: 1, createdAt: -1 });

const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);

export default ActivityLog;
