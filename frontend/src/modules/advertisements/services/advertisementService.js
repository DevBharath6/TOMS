import { apiRequest } from "@/services/api";
import { uploadImageFile } from "@/services/mediaUpload";

export const fetchAdvertisements = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "",
  advertisementType = "",
  displayArea = "",
}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search) params.append("search", search);
  if (status) params.append("status", status);
  if (advertisementType) params.append("advertisementType", advertisementType);
  if (displayArea) params.append("displayArea", displayArea);

  const response = await apiRequest(`/advertisements?${params.toString()}`);
  return response.data;
};

export const fetchAdvertisementById = async (id) => {
  const response = await apiRequest(`/advertisements/${id}`);
  return response.data.advertisement;
};

export const createAdvertisement = async (payload) => {
  const response = await apiRequest("/advertisements", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data.advertisement;
};

export const updateAdvertisement = async ({ id, payload }) => {
  const response = await apiRequest(`/advertisements/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return response.data.advertisement;
};

export const deleteAdvertisement = async (id) => {
  await apiRequest(`/advertisements/${id}`, { method: "DELETE" });
};

export const uploadAdvertisementImage = async (id, file) => {
  const response = await uploadImageFile(`/advertisements/${id}/image`, file);
  return response.data.advertisement;
};

export const removeAdvertisementImage = async (id) => {
  const response = await apiRequest(`/advertisements/${id}/image`, { method: "DELETE" });
  return response.data.advertisement;
};
