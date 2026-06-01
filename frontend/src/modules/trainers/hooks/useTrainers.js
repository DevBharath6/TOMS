import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createTrainer,
  fetchTrainerById,
  fetchTrainerPrograms,
  fetchTrainers,
  updateTrainer,
} from "@/modules/trainers/services/trainerService";

export const trainerKeys = {
  all: ["trainers"],
  lists: () => [...trainerKeys.all, "list"],
  list: (filters) => [...trainerKeys.lists(), filters],
  details: () => [...trainerKeys.all, "detail"],
  detail: (id) => [...trainerKeys.details(), id],
  programs: (id) => [...trainerKeys.all, "programs", id],
};

export function useTrainers(filters) {
  return useQuery({
    queryKey: trainerKeys.list(filters),
    queryFn: () => fetchTrainers(filters),
    placeholderData: (previous) => previous,
  });
}

export function useTrainer(id) {
  return useQuery({
    queryKey: trainerKeys.detail(id),
    queryFn: () => fetchTrainerById(id),
    enabled: Boolean(id),
  });
}

export function useTrainerPrograms(id) {
  return useQuery({
    queryKey: trainerKeys.programs(id),
    queryFn: () => fetchTrainerPrograms(id),
    enabled: Boolean(id),
  });
}

export function useCreateTrainer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTrainer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: trainerKeys.lists() });
    },
  });
}

export function useUpdateTrainer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateTrainer,
    onSuccess: (trainer) => {
      queryClient.invalidateQueries({ queryKey: trainerKeys.lists() });
      queryClient.invalidateQueries({ queryKey: trainerKeys.detail(trainer._id) });
      queryClient.invalidateQueries({ queryKey: trainerKeys.programs(trainer._id) });
    },
  });
}
