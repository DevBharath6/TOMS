import { useQuery } from "@tanstack/react-query";
import {
  fetchLeaveStatistics,
  fetchProgramHealth,
  fetchProgramsReport,
  fetchRoomsReport,
  fetchRunbooksReport,
  fetchSessionDelivery,
  fetchTrainerUtilization,
} from "@/modules/reports/services/reportsService";

export const reportKeys = {
  all: ["reports"],
  trainerUtilization: () => [...reportKeys.all, "trainer-utilization"],
  programHealth: () => [...reportKeys.all, "program-health"],
  programs: () => [...reportKeys.all, "programs"],
  sessionDelivery: () => [...reportKeys.all, "session-delivery"],
  leaveStatistics: () => [...reportKeys.all, "leave-statistics"],
  rooms: () => [...reportKeys.all, "rooms"],
  runbooks: () => [...reportKeys.all, "runbooks"],
};

export function useTrainerUtilizationReport() {
  return useQuery({
    queryKey: reportKeys.trainerUtilization(),
    queryFn: fetchTrainerUtilization,
  });
}

export function useProgramHealthReport() {
  return useQuery({
    queryKey: reportKeys.programHealth(),
    queryFn: fetchProgramHealth,
  });
}

export function useSessionDeliveryReport() {
  return useQuery({
    queryKey: reportKeys.sessionDelivery(),
    queryFn: fetchSessionDelivery,
  });
}

export function useLeaveStatisticsReport() {
  return useQuery({
    queryKey: reportKeys.leaveStatistics(),
    queryFn: fetchLeaveStatistics,
  });
}

export function useProgramsReport() {
  return useQuery({
    queryKey: reportKeys.programs(),
    queryFn: fetchProgramsReport,
  });
}

export function useRoomsReport() {
  return useQuery({
    queryKey: reportKeys.rooms(),
    queryFn: fetchRoomsReport,
  });
}

export function useRunbooksReport() {
  return useQuery({
    queryKey: reportKeys.runbooks(),
    queryFn: fetchRunbooksReport,
  });
}
