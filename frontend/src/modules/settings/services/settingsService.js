import { apiRequest } from "@/services/api";
import { uploadImageFile } from "@/services/mediaUpload";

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

export async function uploadOrganizationLogo(file) {
  const response = await uploadImageFile("/settings/logo", file);
  return response.data.settings;
}

export async function removeOrganizationLogo() {
  const response = await apiRequest("/settings/logo", { method: "DELETE" });
  return response.data.settings;
}

export async function uploadPortalBanner(file) {
  const response = await uploadImageFile("/settings/portal-banner", file);
  return response.data.settings;
}

export async function removePortalBanner() {
  const response = await apiRequest("/settings/portal-banner", { method: "DELETE" });
  return response.data.settings;
}
