/**
 * Session model — core scheduling entity.
 * @see docs/DATABASE_SCHEMA_v1.md
 */
import mongoose from "mongoose";

const SESSION_STATUSES = ["scheduled", "completed", "cancelled", "rescheduled"];
const DELIVERY_MODES = ["online", "offline", "hybrid"];
const ATTENDANCE_STATUSES = ["not_marked", "marked"];

const sessionSchema = new mongoose.Schema(
  {
    sessionCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    programId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },
    trainerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trainer",
      required: true,
    },
    /** Additional trainers on the session (primary is trainerId). */
    secondaryTrainerIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Trainer",
      },
    ],
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
    },
    sessionDate: {
      type: Date,
      required: true,
    },
    startTime: {
      type: String,
      required: true,
      trim: true,
    },
    endTime: {
      type: String,
      required: true,
      trim: true,
    },
    startAt: {
      type: Date,
      required: true,
    },
    endAt: {
      type: Date,
      required: true,
    },
    durationHours: {
      type: Number,
      required: true,
      min: 0,
    },
    deliveryMode: {
      type: String,
      enum: DELIVERY_MODES,
      required: true,
    },
    topicCovered: {
      type: String,
      trim: true,
      maxlength: [300, "Topic cannot exceed 300 characters"],
    },
    meetingLink: {
      type: String,
      trim: true,
      maxlength: [500, "Meeting link cannot exceed 500 characters"],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, "Notes cannot exceed 2000 characters"],
    },
    status: {
      type: String,
      enum: SESSION_STATUSES,
      default: "scheduled",
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    archivedAt: { type: Date },
    archivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    cancelledAt: { type: Date },
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    cancellationReason: {
      type: String,
      trim: true,
      maxlength: [500, "Cancellation reason cannot exceed 500 characters"],
    },
    attendanceStatus: {
      type: String,
      enum: ATTENDANCE_STATUSES,
      default: "not_marked",
    },
    attachments: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    rescheduledFromSessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
    },
    rescheduledToSessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
    },
    originalSessionDate: { type: Date },
    originalStartTime: { type: String, trim: true },
    originalEndTime: { type: String, trim: true },
    rescheduleReason: {
      type: String,
      trim: true,
      maxlength: [500, "Reschedule reason cannot exceed 500 characters"],
    },
    rescheduledAt: { type: Date },
    rescheduledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    completedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    completedAt: { type: Date },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

sessionSchema.index({ trainerId: 1, sessionDate: 1, status: 1 });
sessionSchema.index({ secondaryTrainerIds: 1, sessionDate: 1, status: 1 });
sessionSchema.index({ roomId: 1, sessionDate: 1, status: 1 });
sessionSchema.index({ programId: 1, sessionDate: 1 });
sessionSchema.index({ clientId: 1, sessionDate: 1 });
sessionSchema.index({ sessionDate: 1, status: 1 });
sessionSchema.index({ isArchived: 1, status: 1 });
sessionSchema.index({ startAt: 1, endAt: 1 });

const Session = mongoose.model("Session", sessionSchema);

export default Session;
export { SESSION_STATUSES, DELIVERY_MODES, ATTENDANCE_STATUSES };
