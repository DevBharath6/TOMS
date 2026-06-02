import { apiRequest } from "@/services/api";

export const fetchLeaveStats = async () => {
  const response = await apiRequest("/leave-requests/stats");
  return response.data;
};

export const fetchLeaveRequests = async ({
  page = 1,
  limit = 20,
  status = "",
  leaveType = "",
  trainerId = "",
}) => {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) params.append("status", status);
  if (leaveType) params.append("leaveType", leaveType);
  if (trainerId) params.append("trainerId", trainerId);
  const response = await apiRequest(`/leave-requests?${params.toString()}`);
  return response.data;
};

export const createLeaveRequest = async (payload) => {
  const response = await apiRequest("/leave-requests", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data.leaveRequest;
};

export const approveLeaveRequest = async (id) => {
  const response = await apiRequest(`/leave-requests/${id}/approve`, { method: "POST" });
  return response.data.leaveRequest;
};

export const rejectLeaveRequest = async ({ id, remarks }) => {
  const response = await apiRequest(`/leave-requests/${id}/reject`, {
    method: "POST",
    body: JSON.stringify({ remarks }),
  });
  return response.data.leaveRequest;
};
