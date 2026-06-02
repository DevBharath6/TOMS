import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  approveRunbook,
  archiveRunbook,
  fetchActiveProgramRunbook,
  fetchProgramRunbooks,
  fetchRunbookById,
  fetchRunbookItems,
  fetchRunbooks,
  importRunbook,
  rejectRunbook,
  submitRunbook,
  addRunbookItem,
  deleteRunbookItem,
  reorderRunbookItems,
  updateRunbookItem,
  validateRunbookImport,
} from "@/modules/runbooks/services/runbookService";

export const runbookKeys = {
  all: ["runbooks"],
  lists: () => [...runbookKeys.all, "list"],
  list: (filters) => [...runbookKeys.lists(), filters],
  details: () => [...runbookKeys.all, "detail"],
  detail: (id) => [...runbookKeys.details(), id],
  items: (id) => [...runbookKeys.detail(id), "items"],
  program: (programId) => [...runbookKeys.all, "program", programId],
  programActive: (programId) => [...runbookKeys.all, "program", programId, "active"],
};

export function useRunbooks(filters, options = {}) {
  return useQuery({
    queryKey: runbookKeys.list(filters),
    queryFn: () => fetchRunbooks(filters),
    placeholderData: (prev) => prev,
    ...options,
  });
}

export function useRunbook(id) {
  return useQuery({
    queryKey: runbookKeys.detail(id),
    queryFn: () => fetchRunbookById(id),
    enabled: Boolean(id),
  });
}

export function useRunbookItems(id, options = {}) {
  const { page = 1, limit = 500 } = options;
  return useQuery({
    queryKey: [...runbookKeys.items(id), page, limit],
    queryFn: () => fetchRunbookItems(id, { page, limit }),
    enabled: Boolean(id),
  });
}

export function useProgramRunbooks(programId) {
  return useQuery({
    queryKey: runbookKeys.program(programId),
    queryFn: () => fetchProgramRunbooks(programId),
    enabled: Boolean(programId),
  });
}

export function useActiveProgramRunbook(programId) {
  return useQuery({
    queryKey: runbookKeys.programActive(programId),
    queryFn: () => fetchActiveProgramRunbook(programId),
    enabled: Boolean(programId),
  });
}

export function useValidateRunbookImport() {
  return useMutation({ mutationFn: validateRunbookImport });
}

export function useImportRunbook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: importRunbook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: runbookKeys.lists() });
      queryClient.invalidateQueries({ queryKey: runbookKeys.all });
    },
  });
}

export function useSubmitRunbook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitRunbook,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: runbookKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: runbookKeys.lists() });
    },
  });
}

export function useApproveRunbook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: approveRunbook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: runbookKeys.all });
      queryClient.invalidateQueries({ queryKey: ["programs"] });
    },
  });
}

export function useRejectRunbook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: rejectRunbook,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: runbookKeys.all }),
  });
}

export function useArchiveRunbook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: archiveRunbook,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: runbookKeys.all }),
  });
}

export function useUpdateRunbookItem(runbookId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateRunbookItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: runbookKeys.items(runbookId) });
      queryClient.invalidateQueries({ queryKey: runbookKeys.detail(runbookId) });
    },
  });
}

export function useAddRunbookItem(runbookId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addRunbookItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: runbookKeys.items(runbookId) });
      queryClient.invalidateQueries({ queryKey: runbookKeys.detail(runbookId) });
    },
  });
}

export function useDeleteRunbookItem(runbookId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteRunbookItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: runbookKeys.items(runbookId) });
      queryClient.invalidateQueries({ queryKey: runbookKeys.detail(runbookId) });
    },
  });
}

export function useReorderRunbookItems(runbookId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reorderRunbookItems,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: runbookKeys.items(runbookId) });
    },
  });
}
