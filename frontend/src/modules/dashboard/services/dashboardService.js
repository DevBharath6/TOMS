import { apiRequest } from "@/services/api";

export const fetchDashboardSummary = async () => {
  const response = await apiRequest("/dashboard/summary");
  return response.data.summary;
};

export const fetchTodaySessions = async () => {
  const response = await apiRequest("/dashboard/today-sessions");
  return response.data.sessions;
};

export const fetchUpcomingSessions = async () => {
  const response = await apiRequest("/dashboard/upcoming-sessions");
  return response.data.sessions;
};

export const fetchCancelledSessions = async () => {
  const response = await apiRequest("/dashboard/cancelled-sessions");
  return response.data.sessions;
};

export const fetchDelayedPrograms = async () => {
  const response = await apiRequest("/dashboard/delayed-programs");
  return response.data.programs;
};
