import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAdvertisement,
  deleteAdvertisement,
  fetchAdvertisementById,
  fetchAdvertisements,
  removeAdvertisementImage,
  updateAdvertisement,
  uploadAdvertisementImage,
} from "@/modules/advertisements/services/advertisementService";

export const advertisementKeys = {
  all: ["advertisements"],
  lists: () => [...advertisementKeys.all, "list"],
  list: (filters) => [...advertisementKeys.lists(), filters],
  details: () => [...advertisementKeys.all, "detail"],
  detail: (id) => [...advertisementKeys.details(), id],
};

export function useAdvertisements(filters) {
  return useQuery({
    queryKey: advertisementKeys.list(filters),
    queryFn: () => fetchAdvertisements(filters),
    placeholderData: (previous) => previous,
  });
}

export function useAdvertisement(id) {
  return useQuery({
    queryKey: advertisementKeys.detail(id),
    queryFn: () => fetchAdvertisementById(id),
    enabled: Boolean(id),
  });
}

export function useCreateAdvertisement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdvertisement,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: advertisementKeys.lists() });
    },
  });
}

export function useUpdateAdvertisement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAdvertisement,
    onSuccess: (advertisement) => {
      queryClient.invalidateQueries({ queryKey: advertisementKeys.lists() });
      queryClient.invalidateQueries({ queryKey: advertisementKeys.detail(advertisement._id) });
    },
  });
}

export function useDeleteAdvertisement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAdvertisement,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: advertisementKeys.lists() });
    },
  });
}

export function useUploadAdvertisementImage(id) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file) => uploadAdvertisementImage(id, file),
    onSuccess: (advertisement) => {
      queryClient.invalidateQueries({ queryKey: advertisementKeys.detail(advertisement._id) });
      queryClient.invalidateQueries({ queryKey: advertisementKeys.lists() });
    },
  });
}

export function useRemoveAdvertisementImage(id) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => removeAdvertisementImage(id),
    onSuccess: (advertisement) => {
      queryClient.invalidateQueries({ queryKey: advertisementKeys.detail(advertisement._id) });
      queryClient.invalidateQueries({ queryKey: advertisementKeys.lists() });
    },
  });
}
