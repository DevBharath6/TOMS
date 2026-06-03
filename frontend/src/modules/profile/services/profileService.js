import { apiRequest } from "@/services/api";
import { uploadImageFile } from "@/services/mediaUpload";

export async function fetchProfile() {
  const response = await apiRequest("/profile");
  return response.data;
}

export async function updateProfile(payload) {
  const response = await apiRequest("/profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return response.data;
}

export async function uploadProfileAvatar(file) {
  const response = await uploadImageFile("/profile/avatar", file);
  return response.data;
}

export async function removeProfileAvatar() {
  const response = await apiRequest("/profile/avatar", { method: "DELETE" });
  return response.data;
}
