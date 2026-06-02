import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  calculateProgramPlan,
  createProgram,
  fetchProgramById,
  fetchProgramFormOptions,
  fetchProgramPlanner,
  fetchProgramReport,
  fetchMyPrograms,
  fetchPrograms,
  updateProgram,
} from "@/modules/programs/services/programService";

export const programKeys = {
  all: ["programs"],
  lists: () => [...programKeys.all, "list"],
  list: (filters) => [...programKeys.lists(), filters],
  mine: (filters) => [...programKeys.all, "mine", filters],
  details: () => [...programKeys.all, "detail"],
  detail: (id) => [...programKeys.details(), id],
  formOptions: () => [...programKeys.all, "form-options"],
  report: (id) => [...programKeys.all, "report", id],
  planner: (id) => [...programKeys.all, "planner", id],
  calculatePlan: (input) => [...programKeys.all, "calculate-plan", input],
};

export function useProgramFormOptions() {
  return useQuery({
    queryKey: programKeys.formOptions(),
    queryFn: fetchProgramFormOptions,
    staleTime: 1000 * 60 * 5,
  });
}

export function usePrograms(filters, options = {}) {
  return useQuery({
    queryKey: programKeys.list(filters),
    queryFn: () => fetchPrograms(filters),
    placeholderData: (previous) => previous,
    ...options,
  });
}

export function useMyPrograms(filters, options = {}) {
  return useQuery({
    queryKey: programKeys.mine(filters),
    queryFn: () => fetchMyPrograms(filters),
    placeholderData: (previous) => previous,
    ...options,
  });
}

export function useProgram(id) {
  return useQuery({
    queryKey: programKeys.detail(id),
    queryFn: () => fetchProgramById(id),
    enabled: Boolean(id),
  });
}

export function useProgramReport(id) {
  return useQuery({
    queryKey: programKeys.report(id),
    queryFn: () => fetchProgramReport(id),
    enabled: Boolean(id),
  });
}

export function useProgramPlanner(id) {
  return useQuery({
    queryKey: programKeys.planner(id),
    queryFn: () => fetchProgramPlanner(id),
    enabled: Boolean(id),
  });
}

export function useCalculateProgramPlan() {
  return useMutation({
    mutationFn: calculateProgramPlan,
  });
}

export function useCreateProgram() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProgram,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: programKeys.lists() });
    },
  });
}

export function useUpdateProgram() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProgram,
    onSuccess: (program) => {
      queryClient.invalidateQueries({ queryKey: programKeys.lists() });
      queryClient.invalidateQueries({ queryKey: programKeys.detail(program._id) });
      queryClient.invalidateQueries({ queryKey: programKeys.report(program._id) });
      queryClient.invalidateQueries({ queryKey: programKeys.planner(program._id) });
    },
  });
}
