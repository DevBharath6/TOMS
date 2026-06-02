import { apiRequest } from "@/services/api";

export const fetchRooms = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "",
  roomType = "",
}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search) params.append("search", search);
  if (status) params.append("status", status);
  if (roomType) params.append("roomType", roomType);

  const response = await apiRequest(`/rooms?${params.toString()}`);
  return response.data;
};

export const fetchRoomById = async (id) => {
  const response = await apiRequest(`/rooms/${id}`);
  return response.data.room;
};

export const createRoom = async (payload) => {
  const response = await apiRequest("/rooms", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data.room;
};

export const updateRoom = async ({ id, payload }) => {
  const response = await apiRequest(`/rooms/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return response.data.room;
};

export const deleteRoom = async (id) => {
  await apiRequest(`/rooms/${id}`, { method: "DELETE" });
};
