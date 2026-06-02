import { apiRequest } from "@/services/api";

export const fetchCalendarEvents = async ({
  from,
  to,
  programId = "",
  trainerId = "",
  layer = "sessions",
  roomId = "",
  clientId = "",
  status = "",
}) => {
  const params = new URLSearchParams();
  if (from) params.append("from", from);
  if (to) params.append("to", to);
  if (programId) params.append("programId", programId);
  if (trainerId) params.append("trainerId", trainerId);
  if (layer) params.append("layer", layer);
  if (roomId) params.append("roomId", roomId);
  if (clientId) params.append("clientId", clientId);
  if (status) params.append("status", status);

  const response = await apiRequest(`/calendar/events?${params.toString()}`);
  return response.data.events;
};
