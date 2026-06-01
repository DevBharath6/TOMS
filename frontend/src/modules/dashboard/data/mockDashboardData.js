import {
  BookOpen,
  CalendarDays,
  Users,
  DoorOpen,
  FileText,
  CalendarClock,
} from "lucide-react";

/**
 * Mock dashboard metrics — replace with API in a later sprint.
 */
export const mockDashboardStats = [
  {
    id: "activePrograms",
    title: "Active Programs",
    value: 12,
    description: "Currently running",
    icon: BookOpen,
    accent: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  {
    id: "todaySessions",
    title: "Today's Sessions",
    value: 8,
    description: "Scheduled for today",
    icon: CalendarDays,
    accent: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    id: "availableTrainers",
    title: "Available Trainers",
    value: 5,
    description: "Ready to assign",
    icon: Users,
    accent: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "availableRooms",
    title: "Available Rooms",
    value: 4,
    description: "Open for booking",
    icon: DoorOpen,
    accent: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  {
    id: "pendingRunbooks",
    title: "Pending Runbooks",
    value: 3,
    description: "Awaiting approval",
    icon: FileText,
    accent: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  },
  {
    id: "pendingLeaves",
    title: "Pending Leaves",
    value: 2,
    description: "Needs review",
    icon: CalendarClock,
    accent: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
];

export const mockDashboardSummary = {
  greeting: "Good morning",
  subtitle: "Here's what's happening across training operations today.",
};
