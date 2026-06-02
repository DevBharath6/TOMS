import { apiRequest } from "@/services/api";

export const fetchUsers = async ({ page = 1, limit = 20, search = "", role = "", status = "" }) => {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search) params.append("search", search);
  if (role) params.append("role", role);
  if (status) params.append("status", status);
  const response = await apiRequest(`/users?${params.toString()}`);
  return response.data;
};

export const fetchUserById = async (id) => {
  const response = await apiRequest(`/users/${id}`);
  return response.data.user;
};

export const createUser = async (payload) => {
  const response = await apiRequest("/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data;
};

export const updateUser = async (id, payload) => {
  const response = await apiRequest(`/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return response.data.user;
};

export const setUserStatus = async (id, isActive) => {
  const response = await apiRequest(`/users/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
  return response.data.user;
};

export const resetUserPassword = async (id) => {
  const response = await apiRequest(`/users/${id}/reset-password`, { method: "POST" });
  return response.data;
};
