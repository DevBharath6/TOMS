import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createRoom,
  deleteRoom,
  fetchRoomById,
  fetchRooms,
  updateRoom,
} from "@/modules/rooms/services/roomService";

export const roomKeys = {
  all: ["rooms"],
  lists: () => [...roomKeys.all, "list"],
  list: (filters) => [...roomKeys.lists(), filters],
  details: () => [...roomKeys.all, "detail"],
  detail: (id) => [...roomKeys.details(), id],
};

export function useRooms(filters) {
  return useQuery({
    queryKey: roomKeys.list(filters),
    queryFn: () => fetchRooms(filters),
    placeholderData: (previous) => previous,
  });
}

export function useRoom(id) {
  return useQuery({
    queryKey: roomKeys.detail(id),
    queryFn: () => fetchRoomById(id),
    enabled: Boolean(id),
  });
}

export function useCreateRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRoom,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roomKeys.lists() });
    },
  });
}

export function useUpdateRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateRoom,
    onSuccess: (room) => {
      queryClient.invalidateQueries({ queryKey: roomKeys.lists() });
      queryClient.invalidateQueries({ queryKey: roomKeys.detail(room._id) });
    },
  });
}

export function useDeleteRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteRoom,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roomKeys.lists() });
    },
  });
}
