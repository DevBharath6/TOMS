import Session from "../../models/Session.model.js";
import Program from "../../models/Program.model.js";
import Trainer from "../../models/Trainer.model.js";
import Room from "../../models/Room.model.js";
import Runbook from "../../models/Runbook.model.js";
import LeaveRequest from "../../models/LeaveRequest.model.js";
import { istDateOnlyUtc, utcToIstDateKey } from "../../utils/sessionTime.js";
const todayIstKey = () => utcToIstDateKey(new Date());

export const getDashboardSummary = async () => {
  const today = istDateOnlyUtc(todayIstKey());
  const tomorrow = new Date(today);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

  const [
    activePrograms,
    todaySessions,
    upcomingSessions,
    cancelledSessions,
    delayedPrograms,
    availableTrainers,
    availableRooms,
    pendingRunbooks,
    pendingLeaves,
  ] = await Promise.all([
    Program.countDocuments({
      status: {
        $in: ["active", "planned", "in_progress", "upcoming", "running", "on_hold"],
      },
    }),
    Session.countDocuments({ sessionDate: today, status: { $ne: "cancelled" } }),
    Session.countDocuments({
      sessionDate: { $gt: today },
      status: "scheduled",
    }),
    Session.countDocuments({
      sessionDate: today,
      status: "cancelled",
    }),
    Program.countDocuments({ programHealth: "delayed" }),
    Trainer.countDocuments({ availabilityStatus: "available" }),
    Room.countDocuments({ status: "available" }),
    Runbook.countDocuments({ status: "in_review" }),
    LeaveRequest.countDocuments({ status: "pending" }),
  ]);

  return {
    activePrograms,
    todaySessions,
    upcomingSessions,
    cancelledSessions,
    delayedPrograms,
    availableTrainers,
    availableRooms,
    pendingRunbooks,
    pendingLeaves,
  };
};

export const getTodaySessions = async () => {
  const today = istDateOnlyUtc(todayIstKey());
  return Session.find({ sessionDate: today })
    .sort({ startTime: 1 })
    .populate("programId", "programName programCode")
    .populate({
      path: "trainerId",
      populate: { path: "userId", select: "firstName lastName" },
    })
    .populate("roomId", "roomName roomCode")
    .limit(20);
};

export const getUpcomingSessions = async () => {
  const today = istDateOnlyUtc(todayIstKey());
  return Session.find({ sessionDate: { $gt: today }, status: "scheduled" })
    .sort({ sessionDate: 1, startTime: 1 })
    .populate("programId", "programName programCode")
    .limit(10);
};

export const getCancelledSessionsToday = async () => {
  const today = istDateOnlyUtc(todayIstKey());
  return Session.find({ sessionDate: today, status: "cancelled" })
    .sort({ updatedAt: -1 })
    .populate("programId", "programName")
    .limit(10);
};

export const getDelayedPrograms = async () => {
  return Program.find({ programHealth: { $in: ["delayed", "at_risk"] } })
    .sort({ updatedAt: -1 })
    .populate("clientId", "clientName")
    .limit(10)
    .select("programName programCode programHealth progressPercentage status");
};
