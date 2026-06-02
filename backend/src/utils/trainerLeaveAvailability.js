import LeaveRequest, { HARD_BLOCK_LEAVE_TYPES } from "../models/LeaveRequest.model.js";
import Trainer from "../models/Trainer.model.js";
import { utcToIstDateKey } from "./sessionTime.js";
const dateKeyFromUtc = (value) => utcToIstDateKey(value);

/**
 * Approved leave overlapping an IST session day.
 */
export const findApprovedLeaveForTrainerOnDate = async (trainerId, sessionDate) =>
  LeaveRequest.findOne({
    trainerId,
    status: "approved",
    fromDate: { $lte: sessionDate },
    toDate: { $gte: sessionDate },
  })
    .sort({ approvedAt: -1 })
    .lean();

export const isTrainerOnHardBlockLeave = async (trainerId, sessionDate) => {
  const leave = await findApprovedLeaveForTrainerOnDate(trainerId, sessionDate);
  if (!leave) return false;
  return HARD_BLOCK_LEAVE_TYPES.includes(leave.leaveType);
};

export const isTrainerOnWfhLeave = async (trainerId, sessionDate) => {
  const leave = await findApprovedLeaveForTrainerOnDate(trainerId, sessionDate);
  return leave?.leaveType === "wfh";
};

/**
 * Sync trainer availabilityStatus from active approved leaves (today in IST).
 */
export const syncTrainerAvailabilityStatus = async (trainerId) => {
  const trainer = await Trainer.findById(trainerId);
  if (!trainer) return;

  const todayKey = dateKeyFromUtc(new Date());
  const todayUtc = new Date();

  const activeLeave = await LeaveRequest.findOne({
    trainerId,
    status: "approved",
    fromDate: { $lte: todayUtc },
    toDate: { $gte: todayUtc },
  }).sort({ approvedAt: -1 });

  if (!activeLeave) {
    if (trainer.availabilityStatus === "leave" || trainer.availabilityStatus === "wfh") {
      trainer.availabilityStatus = "available";
      await trainer.save();
    }
    return;
  }

  const nextStatus = activeLeave.leaveType === "wfh" ? "wfh" : "leave";
  if (trainer.availabilityStatus !== nextStatus) {
    trainer.availabilityStatus = nextStatus;
    await trainer.save();
  }
};
