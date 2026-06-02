import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  approveLeaveRequest,
  createLeaveRequest,
  fetchLeaveRequests,
  fetchLeaveStats,
  rejectLeaveRequest,
} from "@/modules/leaves/services/leaveService";
import { toast } from "@/lib/toast";

export const leaveKeys = {
  all: ["leave-requests"],
  lists: () => [...leaveKeys.all, "list"],
  list: (filters) => [...leaveKeys.lists(), filters],
  stats: () => [...leaveKeys.all, "stats"],
};

export function useLeaveStats() {
  return useQuery({
    queryKey: leaveKeys.stats(),
    queryFn: fetchLeaveStats,
  });
}

export function useLeaveRequests(filters, options = {}) {
  return useQuery({
    queryKey: leaveKeys.list(filters),
    queryFn: () => fetchLeaveRequests(filters),
    placeholderData: (prev) => prev,
    ...options,
  });
}

export function useCreateLeave() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createLeaveRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: leaveKeys.lists() });
      queryClient.invalidateQueries({ queryKey: leaveKeys.stats() });
      toast.success("Leave request submitted");
    },
    onError: (err) => toast.error(err.message || "Failed to submit leave"),
  });
}

export function useApproveLeave() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: approveLeaveRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: leaveKeys.lists() });
      queryClient.invalidateQueries({ queryKey: leaveKeys.stats() });
      toast.success("Leave approved");
    },
    onError: (err) => toast.error(err.message || "Failed to approve leave"),
  });
}

export function useRejectLeave() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: rejectLeaveRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: leaveKeys.lists() });
      queryClient.invalidateQueries({ queryKey: leaveKeys.stats() });
      toast.success("Leave rejected");
    },
    onError: (err) => toast.error(err.message || "Failed to reject leave"),
  });
}
