import * as dashboardService from "./dashboard.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const getSummary = asyncHandler(async (_req, res) => {
  const summary = await dashboardService.getDashboardSummary();
  res.status(200).json({ success: true, data: { summary } });
});

export const getTodaySessions = asyncHandler(async (_req, res) => {
  const sessions = await dashboardService.getTodaySessions();
  res.status(200).json({ success: true, data: { sessions } });
});

export const getUpcomingSessions = asyncHandler(async (_req, res) => {
  const sessions = await dashboardService.getUpcomingSessions();
  res.status(200).json({ success: true, data: { sessions } });
});

export const getCancelledSessions = asyncHandler(async (_req, res) => {
  const sessions = await dashboardService.getCancelledSessionsToday();
  res.status(200).json({ success: true, data: { sessions } });
});

export const getDelayedPrograms = asyncHandler(async (_req, res) => {
  const programs = await dashboardService.getDelayedPrograms();
  res.status(200).json({ success: true, data: { programs } });
});
