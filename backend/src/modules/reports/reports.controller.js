import * as reportsService from "./reports.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const getTrainerUtilization = asyncHandler(async (_req, res) => {
  const data = await reportsService.getTrainerUtilization();
  res.status(200).json({ success: true, message: "Trainer utilization report", data });
});

export const getProgramHealth = asyncHandler(async (_req, res) => {
  const data = await reportsService.getProgramHealthReport();
  res.status(200).json({ success: true, message: "Program health report", data });
});

export const getSessionDelivery = asyncHandler(async (_req, res) => {
  const data = await reportsService.getSessionDeliveryMetrics();
  res.status(200).json({ success: true, message: "Session delivery metrics", data });
});

export const getLeaveStatistics = asyncHandler(async (_req, res) => {
  const data = await reportsService.getLeaveStatistics();
  res.status(200).json({ success: true, message: "Leave statistics", data });
});

export const getProgramsReport = asyncHandler(async (_req, res) => {
  const data = await reportsService.getProgramsReport();
  res.status(200).json({ success: true, message: "Programs report", data });
});

export const getTrainersReport = asyncHandler(async (_req, res) => {
  const data = await reportsService.getTrainersReport();
  res.status(200).json({ success: true, message: "Trainers report", data });
});

export const getRoomsReport = asyncHandler(async (_req, res) => {
  const data = await reportsService.getRoomsReport();
  res.status(200).json({ success: true, message: "Rooms report", data });
});

export const getRunbooksReport = asyncHandler(async (_req, res) => {
  const data = await reportsService.getRunbooksReport();
  res.status(200).json({ success: true, message: "Runbooks report", data });
});
