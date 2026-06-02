/**
 * Trainer leave requests.
 */
import mongoose from "mongoose";

const LEAVE_TYPES = ["casual", "sick", "emergency", "vacation", "wfh"];

const LEAVE_STATUSES = ["pending", "approved", "rejected"];

const HARD_BLOCK_LEAVE_TYPES = ["casual", "sick", "emergency", "vacation"];

const leaveRequestSchema = new mongoose.Schema(
  {
    trainerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trainer",
      required: true,
      index: true,
    },
    leaveType: {
      type: String,
      enum: LEAVE_TYPES,
      required: true,
    },
    fromDate: { type: Date, required: true },
    toDate: { type: Date, required: true },
    totalDays: { type: Number, required: true, min: 1 },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: LEAVE_STATUSES,
      default: "pending",
    },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    approvedAt: { type: Date },
    rejectionRemarks: { type: String, trim: true, maxlength: 500 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

leaveRequestSchema.index({ trainerId: 1, status: 1 });
leaveRequestSchema.index({ fromDate: 1, toDate: 1 });

const LeaveRequest = mongoose.model("LeaveRequest", leaveRequestSchema);

export default LeaveRequest;
export { LEAVE_TYPES, LEAVE_STATUSES, HARD_BLOCK_LEAVE_TYPES };
