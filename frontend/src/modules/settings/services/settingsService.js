import { apiRequest } from "@/services/api";

/** Public branding fields — no admin role required */
export async function fetchBranding() {
  const response = await apiRequest("/settings/branding");
  return response.data;
}

export async function fetchSettings() {
  const response = await apiRequest("/settings");
  return response.data.settings;
}

export async function updateSettings(payload) {
  const response = await apiRequest("/settings", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return response.data.settings;
}
