import { useQuery } from "@tanstack/react-query";
import { fetchCalendarEvents } from "@/modules/calendar/services/calendarService";

export const calendarKeys = {
  all: ["calendar"],
  events: (filters) => [...calendarKeys.all, "events", filters],
};

export function useCalendarEvents(filters, options = {}) {
  return useQuery({
    queryKey: calendarKeys.events(filters),
    queryFn: () => fetchCalendarEvents(filters),
    enabled: Boolean(filters?.from && filters?.to),
    ...options,
  });
}
