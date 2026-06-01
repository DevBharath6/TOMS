import { apiRequest } from "@/services/api";

export const fetchClients = async ({ page = 1, limit = 10, search = "", status = "" }) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search) params.append("search", search);
  if (status) params.append("status", status);

  const response = await apiRequest(`/clients?${params.toString()}`);
  return response.data;
};

export const fetchClientById = async (id) => {
  const response = await apiRequest(`/clients/${id}`);
  return response.data.client;
};

export const createClient = async (payload) => {
  const response = await apiRequest("/clients", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data.client;
};

export const updateClient = async ({ id, payload }) => {
  const response = await apiRequest(`/clients/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return response.data.client;
};

export const deleteClient = async (id) => {
  await apiRequest(`/clients/${id}`, { method: "DELETE" });
};
