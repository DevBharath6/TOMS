import { apiRequest } from "@/services/api";

export const fetchSessions = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "",
  programId = "",
  trainerId = "",
  roomId = "",
  clientId = "",
  date = "",
  from = "",
  to = "",
  includeArchived = false,
}) => {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search) params.append("search", search);
  if (status) params.append("status", status);
  if (programId) params.append("programId", programId);
  if (trainerId) params.append("trainerId", trainerId);
  if (roomId) params.append("roomId", roomId);
  if (clientId) params.append("clientId", clientId);
  if (date) params.append("date", date);
  if (from) params.append("from", from);
  if (to) params.append("to", to);
  if (includeArchived) params.append("includeArchived", "true");

  const response = await apiRequest(`/sessions?${params.toString()}`);
  return response.data;
};

export const fetchSessionById = async (id) => {
  const response = await apiRequest(`/sessions/${id}`);
  return response.data.session;
};

export const createSession = async (payload) => {
  const response = await apiRequest("/sessions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data.session;
};

export const updateSession = async ({ id, payload }) => {
  const response = await apiRequest(`/sessions/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return response.data.session;
};

export const checkSessionAvailability = async (payload) => {
  try {
    const response = await apiRequest("/sessions/check-availability", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return response.data;
  } catch (error) {
    if (error.status === 400) {
      return {
        allowed: false,
        trainerAvailable: false,
        roomAvailable: false,
        errors:
          error.errors?.length > 0 ? error.errors : [error.message || "Validation failed"],
      };
    }
    throw error;
  }
};

export const completeSession = async ({ id, payload = {} }) => {
  const response = await apiRequest(`/sessions/${id}/complete`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data.session;
};

export const cancelSession = async ({ id, reason }) => {
  const response = await apiRequest(`/sessions/${id}/cancel`, {
    method: "PATCH",
    body: JSON.stringify({ reason }),
  });
  return response.data.session;
};

export const rescheduleSession = async ({ id, payload }) => {
  const response = await apiRequest(`/sessions/${id}/reschedule`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return response.data;
};

export const updateSessionNotes = async ({ id, notes }) => {
  const response = await apiRequest(`/sessions/${id}/notes`, {
    method: "PATCH",
    body: JSON.stringify({ notes }),
  });
  return response.data.session;
};

export const fetchSessionArchivePreview = async (id) => {
  const response = await apiRequest(`/sessions/${id}/archive-preview`);
  return response.data;
};

export const archiveSession = async ({ id, reason, confirmFutureSessions }) => {
  const response = await apiRequest(`/sessions/${id}/archive`, {
    method: "PATCH",
    body: JSON.stringify({ reason, confirmFutureSessions }),
  });
  return response.data.session;
};

export const restoreSession = async ({ id, reason }) => {
  const response = await apiRequest(`/sessions/${id}/restore`, {
    method: "PATCH",
    body: JSON.stringify({ reason }),
  });
  return response.data.session;
};
