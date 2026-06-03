import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchProfile,
  removeProfileAvatar,
  updateProfile,
  uploadProfileAvatar,
} from "@/modules/profile/services/profileService";

export const profileKeys = {
  all: ["profile"],
  me: () => [...profileKeys.all, "me"],
};

export function useProfile() {
  return useQuery({
    queryKey: profileKeys.me(),
    queryFn: fetchProfile,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileKeys.me() });
    },
  });
}

export function useUploadProfileAvatar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: uploadProfileAvatar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileKeys.me() });
    },
  });
}

export function useRemoveProfileAvatar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeProfileAvatar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileKeys.me() });
    },
  });
}
