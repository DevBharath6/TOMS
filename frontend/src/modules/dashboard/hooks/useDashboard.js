import { useQuery } from "@tanstack/react-query";
import {
  fetchCancelledSessions,
  fetchDashboardSummary,
  fetchDelayedPrograms,
  fetchTodaySessions,
  fetchUpcomingSessions,
} from "@/modules/dashboard/services/dashboardService";

export const dashboardKeys = {
  all: ["dashboard"],
  summary: () => [...dashboardKeys.all, "summary"],
  today: () => [...dashboardKeys.all, "today-sessions"],
  upcoming: () => [...dashboardKeys.all, "upcoming-sessions"],
  cancelled: () => [...dashboardKeys.all, "cancelled-sessions"],
  delayed: () => [...dashboardKeys.all, "delayed-programs"],
};

export function useDashboardSummary() {
  return useQuery({
    queryKey: dashboardKeys.summary(),
    queryFn: fetchDashboardSummary,
    staleTime: 60 * 1000,
  });
}

export function useTodaySessions() {
  return useQuery({
    queryKey: dashboardKeys.today(),
    queryFn: fetchTodaySessions,
  });
}

export function useUpcomingSessions() {
  return useQuery({
    queryKey: dashboardKeys.upcoming(),
    queryFn: fetchUpcomingSessions,
  });
}

export function useCancelledSessions() {
  return useQuery({
    queryKey: dashboardKeys.cancelled(),
    queryFn: fetchCancelledSessions,
  });
}

export function useDelayedPrograms() {
  return useQuery({
    queryKey: dashboardKeys.delayed(),
    queryFn: fetchDelayedPrograms,
  });
}
