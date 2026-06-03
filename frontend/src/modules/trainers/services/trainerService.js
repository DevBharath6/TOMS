import { apiRequest } from "@/services/api";
import { uploadImageFile } from "@/services/mediaUpload";
import { parseSkillsToPayload } from "@/modules/trainers/validations/trainerSchema";

const normalizeFilter = (value) => {
  if (!value || value === "all") {
    return "";
  }
  return value;
};

const buildTrainerPayload = (values) => ({
  fullName: values.fullName,
  email: values.email,
  phone: values.phone || "",
  alternatePhone: values.alternatePhone || "",
  trainerType: values.trainerType,
  skills: parseSkillsToPayload(values.skills),
  experience: values.experience === "" ? undefined : values.experience,
  availabilityStatus: values.availabilityStatus,
  notes: values.notes || "",
});

export const fetchTrainers = async ({
  page = 1,
  limit = 10,
  search = "",
  trainerType = "",
  availabilityStatus = "",
}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const typeFilter = normalizeFilter(trainerType);
  const statusFilter = normalizeFilter(availabilityStatus);

  if (search) params.append("search", search);
  if (typeFilter) params.append("trainerType", typeFilter);
  if (statusFilter) params.append("availabilityStatus", statusFilter);

  const response = await apiRequest(`/trainers?${params.toString()}`);
  return response.data;
};

export const fetchTrainerById = async (id) => {
  const response = await apiRequest(`/trainers/${id}`);
  return response.data.trainer;
};

export const fetchTrainerPrograms = async (id) => {
  const response = await apiRequest(`/trainers/${id}/programs`);
  return response.data.programs;
};

export const createTrainer = async (values) => {
  const response = await apiRequest("/trainers", {
    method: "POST",
    body: JSON.stringify(buildTrainerPayload(values)),
  });
  return response.data.trainer;
};

export const fetchTrainerDeactivationPreview = async (id) => {
  const response = await apiRequest(`/trainers/${id}/deactivation-preview`);
  return response.data;
};

export const deactivateTrainer = async ({ id, reason }) => {
  const response = await apiRequest(`/trainers/${id}/deactivate`, {
    method: "PATCH",
    body: JSON.stringify({ reason }),
  });
  return response.data.trainer;
};

export const reactivateTrainer = async ({ id, reason }) => {
  const response = await apiRequest(`/trainers/${id}/reactivate`, {
    method: "PATCH",
    body: JSON.stringify({ reason }),
  });
  return response.data.trainer;
};

export const updateTrainer = async ({ id, values }) => {
  const response = await apiRequest(`/trainers/${id}`, {
    method: "PUT",
    body: JSON.stringify(buildTrainerPayload(values)),
  });
  return response.data.trainer;
};

export const uploadTrainerPhoto = async (id, file) => {
  const response = await uploadImageFile(`/trainers/${id}/photo`, file);
  return response.data.trainer;
};

export const removeTrainerPhoto = async (id) => {
  const response = await apiRequest(`/trainers/${id}/photo`, { method: "DELETE" });
  return response.data.trainer;
};
