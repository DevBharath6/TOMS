import { apiRequest } from "@/services/api";
import { uploadImageFile } from "@/services/mediaUpload";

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
  includeArchived = false,
}) => {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  const statusFilter = status && status !== "all" ? status : "";
  if (search) params.append("search", search);
  if (statusFilter) params.append("status", statusFilter);
  if (clientId) params.append("clientId", clientId);
  if (trainerId) params.append("trainerId", trainerId);
  if (includeArchived) params.append("includeArchived", "true");

  const response = await apiRequest(`/programs?${params.toString()}`);
  return response.data;
};

const lifecyclePatch = (id, action, body = {}) =>
  apiRequest(`/programs/${id}/${action}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  }).then((r) => r.data.program);

export const fetchProgramLifecyclePreview = async (id, action = "archive") => {
  const response = await apiRequest(
    `/programs/${id}/lifecycle-preview?action=${action}`
  );
  return response.data;
};

export const activateProgram = (id, body) => lifecyclePatch(id, "activate", body);
export const holdProgram = (id, body) => lifecyclePatch(id, "hold", body);
export const completeProgram = (id, body) => lifecyclePatch(id, "complete", body);
export const archiveProgram = (id, body) => lifecyclePatch(id, "archive", body);
export const restoreProgram = (id, body) => lifecyclePatch(id, "restore", body);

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

export const uploadProgramBanner = async (id, file) => {
  const response = await uploadImageFile(`/programs/${id}/banner`, file);
  return response.data.program;
};

export const removeProgramBanner = async (id) => {
  const response = await apiRequest(`/programs/${id}/banner`, { method: "DELETE" });
  return response.data.program;
};
