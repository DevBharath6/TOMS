import { apiRequest, API_BASE_URL, getAuthToken } from "@/services/api";

const uploadRequest = async (endpoint, formData) => {
  const token = getAuthToken();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    headers,
    body: formData,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || "Request failed");
    error.status = response.status;
    error.errors = data.errors || [];
    throw error;
  }
  return data;
};

export const downloadRunbookTemplate = async () => {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/runbooks/template`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) throw new Error("Failed to download template");
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "runbook-template.xlsx";
  a.click();
  URL.revokeObjectURL(url);
};

export const validateRunbookImport = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await uploadRequest("/runbooks/import/validate", formData);
  return response.data;
};

export const downloadImportErrorReport = async (token) => {
  const authToken = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/runbooks/import/error-report/${token}`, {
    headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
  });
  if (!response.ok) throw new Error("Failed to download error report");
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "runbook-import-errors.xlsx";
  a.click();
  URL.revokeObjectURL(url);
};

export const importRunbook = async (payload) => {
  const response = await apiRequest("/runbooks/import", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data.runbook;
};

export const fetchRunbooks = async ({ page = 1, limit = 20, programId = "", status = "", search = "" }) => {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (programId) params.append("programId", programId);
  if (status) params.append("status", status);
  if (search) params.append("search", search);
  const response = await apiRequest(`/runbooks?${params.toString()}`);
  return response.data;
};

export const fetchRunbookById = async (id) => {
  const response = await apiRequest(`/runbooks/${id}`);
  return response.data.runbook;
};

export const fetchRunbookItems = async (id, { page = 1, limit = 200 } = {}) => {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  const response = await apiRequest(`/runbooks/${id}/items?${params.toString()}`);
  return response.data;
};

export const fetchProgramRunbooks = async (programId) => {
  const response = await apiRequest(`/programs/${programId}/runbooks`);
  return response.data.runbooks;
};

export const fetchActiveProgramRunbook = async (programId) => {
  const response = await apiRequest(`/programs/${programId}/runbooks/active`);
  return response.data.runbook;
};

export const submitRunbook = async (id) => {
  const response = await apiRequest(`/runbooks/${id}/submit`, { method: "POST" });
  return response.data.runbook;
};

export const approveRunbook = async (id) => {
  const response = await apiRequest(`/runbooks/${id}/approve`, { method: "POST" });
  return response.data.runbook;
};

export const rejectRunbook = async ({ id, remarks }) => {
  const response = await apiRequest(`/runbooks/${id}/reject`, {
    method: "POST",
    body: JSON.stringify({ remarks }),
  });
  return response.data.runbook;
};

export const archiveRunbook = async (id) => {
  const response = await apiRequest(`/runbooks/${id}/archive`, { method: "POST" });
  return response.data.runbook;
};

export const updateRunbookItem = async ({ runbookId, itemId, payload }) => {
  const response = await apiRequest(`/runbooks/${runbookId}/items/${itemId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return response.data.item;
};

export const addRunbookItem = async ({ runbookId, payload }) => {
  const response = await apiRequest(`/runbooks/${runbookId}/items`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data.item;
};

export const deleteRunbookItem = async ({ runbookId, itemId }) => {
  await apiRequest(`/runbooks/${runbookId}/items/${itemId}`, {
    method: "DELETE",
  });
};

export const reorderRunbookItems = async ({ runbookId, orderedIds }) => {
  const response = await apiRequest(`/runbooks/${runbookId}/items/reorder`, {
    method: "PATCH",
    body: JSON.stringify({ orderedIds }),
  });
  return response.data;
};
