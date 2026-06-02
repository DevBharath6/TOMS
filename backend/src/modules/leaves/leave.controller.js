import * as leaveService from "./leave.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiError } from "../../utils/ApiError.js";

const resolveTrainerScope = async (req) => {
  if (req.user.role !== "trainer") return null;
  const trainerId = await leaveService.getTrainerIdForUser(req.user._id);
  if (!trainerId) {
    throw new ApiError(403, "Trainer profile not found");
  }
  return trainerId;
};

export const getLeaveStats = asyncHandler(async (req, res) => {
  const trainerScope = await resolveTrainerScope(req);

  const stats = await leaveService.getLeaveStatistics({
    trainerId: trainerScope || req.query.trainerId,
  });

  res.status(200).json({
    success: true,
    message: "Leave statistics retrieved successfully",
    data: stats,
  });
});

export const getLeaveRequests = asyncHandler(async (req, res) => {
  const trainerScope = await resolveTrainerScope(req);

  const data = await leaveService.getLeaveRequests({
    page: req.query.page,
    limit: req.query.limit,
    status: req.query.status,
    leaveType: req.query.leaveType,
    trainerId: trainerScope || req.query.trainerId,
  });

  res.status(200).json({
    success: true,
    message: "Leave requests retrieved successfully",
    data,
  });
});

export const getLeaveRequestById = asyncHandler(async (req, res) => {
  const leave = await leaveService.getLeaveRequestById(req.params.id);
  const trainerScope = await resolveTrainerScope(req);

  if (trainerScope && leave.trainerId._id.toString() !== trainerScope.toString()) {
    throw new ApiError(403, "You do not have permission to view this leave request");
  }

  res.status(200).json({
    success: true,
    message: "Leave request retrieved successfully",
    data: { leaveRequest: leave },
  });
});

export const createLeaveRequest = asyncHandler(async (req, res) => {
  let trainerId = req.body.trainerId;

  if (req.user.role === "trainer") {
    trainerId = await resolveTrainerScope(req);
  }

  if (!trainerId) {
    throw new ApiError(400, "Trainer is required");
  }

  const leave = await leaveService.createLeaveRequest(req.body, req.user._id, trainerId);

  res.status(201).json({
    success: true,
    message: "Leave request created successfully",
    data: { leaveRequest: leave },
  });
});

export const approveLeaveRequest = asyncHandler(async (req, res) => {
  const leave = await leaveService.approveLeaveRequest(req.params.id, req.user._id);

  res.status(200).json({
    success: true,
    message: "Leave request approved",
    data: { leaveRequest: leave },
  });
});

export const rejectLeaveRequest = asyncHandler(async (req, res) => {
  const leave = await leaveService.rejectLeaveRequest(
    req.params.id,
    req.body.remarks,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: "Leave request rejected",
    data: { leaveRequest: leave },
  });
});
