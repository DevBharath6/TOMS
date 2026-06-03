import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  cancelSession,
  checkSessionAvailability,
  completeSession,
  createSession,
  fetchSessionById,
  fetchSessions,
  rescheduleSession,
  updateSession,
  updateSessionNotes,
  archiveSession,
  restoreSession,
} from "@/modules/sessions/services/sessionService";

export const sessionKeys = {
  all: ["sessions"],
  lists: () => [...sessionKeys.all, "list"],
  list: (filters) => [...sessionKeys.lists(), filters],
  details: () => [...sessionKeys.all, "detail"],
  detail: (id) => [...sessionKeys.details(), id],
};

export function useSessions(filters, options = {}) {
  return useQuery({
    queryKey: sessionKeys.list(filters),
    queryFn: () => fetchSessions(filters),
    placeholderData: (previous) => previous,
    ...options,
  });
}

export function useSession(id) {
  return useQuery({
    queryKey: sessionKeys.detail(id),
    queryFn: () => fetchSessionById(id),
    enabled: Boolean(id),
  });
}

export function useCheckSessionAvailability() {
  return useMutation({ mutationFn: checkSessionAvailability });
}

export function useCreateSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ["programs"] });
    },
  });
}

export function useUpdateSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateSession,
    onSuccess: (session) => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: sessionKeys.detail(session._id) });
    },
  });
}

export function useCompleteSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: completeSession,
    onSuccess: (session) => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: sessionKeys.detail(session._id) });
      queryClient.invalidateQueries({ queryKey: ["programs"] });
      queryClient.invalidateQueries({ queryKey: ["runbooks"] });
    },
  });
}

export function useCancelSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ["programs"] });
    },
  });
}

export function useRescheduleSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: rescheduleSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.lists() });
    },
  });
}

export function useUpdateSessionNotes() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateSessionNotes,
    onSuccess: (session) => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.detail(session._id) });
    },
  });
}

export function useArchiveSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: archiveSession,
    onSuccess: (session) => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: sessionKeys.detail(session._id) });
    },
  });
}

export function useRestoreSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: restoreSession,
    onSuccess: (session) => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: sessionKeys.detail(session._id) });
    },
  });
}
