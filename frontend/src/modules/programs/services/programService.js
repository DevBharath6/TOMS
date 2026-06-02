import { apiRequest } from "@/services/api";

export const fetchProgramFormOptions = async () => {
  const response = await apiRequest("/programs/options/form");
  return response.data;
};

export const fetchPrograms = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "",
  clientId = "",
  trainerId = "",
}) => {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  const statusFilter = status && status !== "all" ? status : "";
  if (search) params.append("search", search);
  if (statusFilter) params.append("status", statusFilter);
  if (clientId) params.append("clientId", clientId);
  if (trainerId) params.append("trainerId", trainerId);

  const response = await apiRequest(`/programs?${params.toString()}`);
  return response.data;
};

export const fetchMyPrograms = async ({ page = 1, limit = 10, search = "", status = "" }) => {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  const statusFilter = status && status !== "all" ? status : "";
  if (search) params.append("search", search);
  if (statusFilter) params.append("status", statusFilter);

  const response = await apiRequest(`/programs/mine?${params.toString()}`);
  return response.data;
};

export const fetchProgramById = async (id) => {
  const response = await apiRequest(`/programs/${id}`);
  return response.data.program;
};

export const fetchProgramPlanner = async (id) => {
  const response = await apiRequest(`/programs/${id}/planner`);
  return response.data;
};

export const calculateProgramPlan = async (payload) => {
  const response = await apiRequest("/programs/calculate-plan", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data.plan;
};

export const createProgram = async (payload) => {
  const response = await apiRequest("/programs", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data.program;
};

export const updateProgram = async ({ id, payload }) => {
  const response = await apiRequest(`/programs/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return response.data.program;
};

export const fetchProgramReport = async (id) => {
  const response = await apiRequest(`/programs/${id}/report`);
  return response.data.report;
};
