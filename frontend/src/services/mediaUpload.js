import { API_BASE_URL, getAuthToken } from "@/services/api";

/**
 * POST multipart image to an API path. Field name must match backend multer (avatar).
 */
export async function uploadImageFile(path, file, fieldName = "avatar") {
  const token = getAuthToken();
  const formData = new FormData();
  formData.append(fieldName, file);

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "Upload failed");
    error.status = response.status;
    throw error;
  }

  return data;
}
