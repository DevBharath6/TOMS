import { apiRequest } from "@/services/api";

export async function fetchTrainerUtilization() {
  const response = await apiRequest("/reports/trainer-utilization");
  return response.data;
}

export async function fetchProgramHealth() {
  const response = await apiRequest("/reports/program-health");
  return response.data;
}

export async function fetchSessionDelivery() {
  const response = await apiRequest("/reports/session-delivery");
  return response.data;
}

export async function fetchLeaveStatistics() {
  const response = await apiRequest("/reports/leave-statistics");
  return response.data;
}

export async function fetchProgramsReport() {
  const response = await apiRequest("/reports/programs");
  return response.data;
}

export async function fetchRoomsReport() {
  const response = await apiRequest("/reports/rooms");
  return response.data;
}

export async function fetchRunbooksReport() {
  const response = await apiRequest("/reports/runbooks");
  return response.data;
}
