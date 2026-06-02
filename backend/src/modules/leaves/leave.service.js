import LeaveRequest, { LEAVE_TYPES, LEAVE_STATUSES } from "../../models/LeaveRequest.model.js";
import Trainer from "../../models/Trainer.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { istDateOnlyUtc } from "../../utils/sessionTime.js";
import { syncTrainerAvailabilityStatus } from "../../utils/trainerLeaveAvailability.js";

const populateLeave = (query) =>
  query
    .populate({
      path: "trainerId",
      populate: { path: "userId", select: "firstName lastName email" },
    })
    .populate("createdBy", "firstName lastName email")
    .populate("approvedBy", "firstName lastName email");

const computeTotalDays = (fromDate, toDate) => {
  const from = new Date(fromDate);
  const to = new Date(toDate);
  const diff = to.getTime() - from.getTime();
  return Math.floor(diff / (24 * 60 * 60 * 1000)) + 1;
};

export const getTrainerIdForUser = async (userId) => {
  const trainer = await Trainer.findOne({ userId });
  return trainer?._id ?? null;
};

export const getLeaveRequests = async ({
  page = 1,
  limit = 20,
  status,
  trainerId,
  leaveType,
}) => {
  const filter = {};
  if (status) filter.status = status;
  if (trainerId) filter.trainerId = trainerId;
  if (leaveType) filter.leaveType = leaveType;

  const skip = (page - 1) * limit;

  const [leaveRequests, total] = await Promise.all([
    populateLeave(
      LeaveRequest.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)
    ),
    LeaveRequest.countDocuments(filter),
  ]);

  return {
    leaveRequests,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
};

export const getLeaveRequestById = async (id) => {
  const leave = await populateLeave(LeaveRequest.findById(id));

  if (!leave) {
    throw new ApiError(404, "Leave request not found");
  }

  return leave;
};

export const createLeaveRequest = async (data, userId, trainerId) => {
  const fromDate = istDateOnlyUtc(data.fromDate);
  const toDate = istDateOnlyUtc(data.toDate);

  if (!fromDate || !toDate) {
    throw new ApiError(400, "Valid from and to dates are required");
  }

  if (toDate < fromDate) {
    throw new ApiError(400, "To date must be on or after from date");
  }

  if (!LEAVE_TYPES.includes(data.leaveType)) {
    throw new ApiError(400, "Invalid leave type");
  }

  const totalDays = computeTotalDays(fromDate, toDate);

  const leave = await LeaveRequest.create({
    trainerId,
    leaveType: data.leaveType,
    fromDate,
    toDate,
    totalDays,
    reason: data.reason.trim(),
    status: "pending",
    createdBy: userId,
  });

  return getLeaveRequestById(leave._id);
};

export const approveLeaveRequest = async (id, userId) => {
  const leave = await LeaveRequest.findById(id);

  if (!leave) {
    throw new ApiError(404, "Leave request not found");
  }

  if (leave.status !== "pending") {
    throw new ApiError(400, "Only pending leave requests can be approved");
  }

  leave.status = "approved";
  leave.approvedBy = userId;
  leave.approvedAt = new Date();
  leave.rejectionRemarks = "";
  await leave.save();

  await syncTrainerAvailabilityStatus(leave.trainerId);

  return getLeaveRequestById(id);
};

export const rejectLeaveRequest = async (id, remarks, userId) => {
  const leave = await LeaveRequest.findById(id);

  if (!leave) {
    throw new ApiError(404, "Leave request not found");
  }

  if (leave.status !== "pending") {
    throw new ApiError(400, "Only pending leave requests can be rejected");
  }

  leave.status = "rejected";
  leave.rejectionRemarks = remarks?.trim() || "";
  leave.approvedBy = userId;
  leave.approvedAt = new Date();
  await leave.save();

  await syncTrainerAvailabilityStatus(leave.trainerId);

  return getLeaveRequestById(id);
};

export const getLeaveStatistics = async ({ trainerId } = {}) => {
  const filter = {};
  if (trainerId) filter.trainerId = trainerId;

  const [byStatus, byType, pendingCount, recent] = await Promise.all([
    LeaveRequest.aggregate([{ $match: filter }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
    LeaveRequest.aggregate([{ $match: filter }, { $group: { _id: "$leaveType", count: { $sum: 1 } } }]),
    LeaveRequest.countDocuments({ ...filter, status: "pending" }),
    populateLeave(
      LeaveRequest.find(filter).sort({ updatedAt: -1 }).limit(5)
    ),
  ]);

  const total = byStatus.reduce((sum, s) => sum + s.count, 0);

  return {
    total,
    pending: pendingCount,
    byStatus: Object.fromEntries(byStatus.map((r) => [r._id, r.count])),
    byType: Object.fromEntries(byType.map((r) => [r._id, r.count])),
    recent,
  };
};

export { LEAVE_TYPES, LEAVE_STATUSES };
