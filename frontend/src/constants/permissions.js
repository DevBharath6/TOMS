import {
  BookOpen,
  Calendar,
  CalendarClock,
  DoorOpen,
  FileText,
  LayoutDashboard,
  Settings,
  UserCircle,
  Users,
} from "lucide-react";
import { ROLES } from "@/constants/roles";
import { ROUTES } from "@/constants/routes";

const ALL_ROLES = [
  ROLES.SUPER_ADMIN,
  ROLES.OPERATIONS,
  ROLES.TRAINER,
  ROLES.SALES,
];

const ADMIN_OPS = [ROLES.SUPER_ADMIN, ROLES.OPERATIONS];

/**
 * Which roles may access each route path.
 * @see docs/API_SPECIFICATION_v1.md — Role Access Matrix
 */
export const ROUTE_ACCESS = {
  [ROUTES.DASHBOARD]: ALL_ROLES,
  [ROUTES.PROGRAMS]: ADMIN_OPS,
  [ROUTES.PROGRAM_CREATE]: ADMIN_OPS,
  [ROUTES.PROGRAM_DETAIL]: ADMIN_OPS,
  [ROUTES.PROGRAM_EDIT]: ADMIN_OPS,
  [ROUTES.CLIENTS]: [ROLES.SUPER_ADMIN, ROLES.OPERATIONS, ROLES.SALES],
  [ROUTES.CLIENT_DETAIL]: [ROLES.SUPER_ADMIN, ROLES.OPERATIONS, ROLES.SALES],
  [ROUTES.TRAINERS]: ADMIN_OPS,
  [ROUTES.TRAINER_CREATE]: ADMIN_OPS,
  [ROUTES.TRAINER_DETAIL]: [...ADMIN_OPS, ROLES.TRAINER],
  [ROUTES.TRAINER_EDIT]: ADMIN_OPS,
  [ROUTES.ROOMS]: ADMIN_OPS,
  [ROUTES.CALENDAR]: ADMIN_OPS,
  [ROUTES.RUNBOOKS]: ADMIN_OPS,
  [ROUTES.REPORTS]: ADMIN_OPS,
  [ROUTES.SETTINGS]: [ROLES.SUPER_ADMIN],
  [ROUTES.MY_PROGRAMS]: [ROLES.TRAINER],
  [ROUTES.MY_SESSIONS]: [ROLES.TRAINER],
  [ROUTES.MY_RUNBOOKS]: [ROLES.TRAINER],
  [ROUTES.LEAVES]: [ROLES.SUPER_ADMIN, ROLES.OPERATIONS, ROLES.TRAINER],
};

/**
 * Sidebar navigation — filtered by role at runtime.
 */
export const NAVIGATION_ITEMS = [
  {
    key: "dashboard",
    label: "Dashboard",
    path: ROUTES.DASHBOARD,
    icon: LayoutDashboard,
    roles: ALL_ROLES,
    end: true,
  },
  {
    key: "programs",
    label: "Programs",
    path: ROUTES.PROGRAMS,
    icon: BookOpen,
    roles: ADMIN_OPS,
  },
  {
    key: "clients",
    label: "Clients",
    path: ROUTES.CLIENTS,
    icon: Users,
    roles: [ROLES.SUPER_ADMIN, ROLES.OPERATIONS, ROLES.SALES],
  },
  {
    key: "trainers",
    label: "Trainers",
    path: ROUTES.TRAINERS,
    icon: UserCircle,
    roles: ADMIN_OPS,
  },
  {
    key: "rooms",
    label: "Rooms",
    path: ROUTES.ROOMS,
    icon: DoorOpen,
    roles: ADMIN_OPS,
  },
  {
    key: "reports",
    label: "Reports",
    path: ROUTES.REPORTS,
    icon: FileText,
    roles: ADMIN_OPS,
  },
  {
    key: "settings",
    label: "Settings",
    path: ROUTES.SETTINGS,
    icon: Settings,
    roles: [ROLES.SUPER_ADMIN],
  },
  {
    key: "my-programs",
    label: "My Programs",
    path: ROUTES.MY_PROGRAMS,
    icon: BookOpen,
    roles: [ROLES.TRAINER],
  },
  {
    key: "my-sessions",
    label: "My Sessions",
    path: ROUTES.MY_SESSIONS,
    icon: Calendar,
    roles: [ROLES.TRAINER],
  },
  {
    key: "my-runbooks",
    label: "My Runbooks",
    path: ROUTES.MY_RUNBOOKS,
    icon: FileText,
    roles: [ROLES.TRAINER],
  },
  {
    key: "leave-requests",
    label: "Leave Requests",
    path: ROUTES.LEAVES,
    icon: CalendarClock,
    roles: [ROLES.SUPER_ADMIN, ROLES.OPERATIONS],
  },
  {
    key: "my-leaves",
    label: "My Leaves",
    path: ROUTES.LEAVES,
    icon: CalendarClock,
    roles: [ROLES.TRAINER],
  },
];

/**
 * Check if a role can access a route path.
 */
export const canAccessRoute = (role, path) => {
  if (!role || !path) {
    return false;
  }

  const allowedRoles = ROUTE_ACCESS[path];

  if (!allowedRoles) {
    return false;
  }

  return allowedRoles.includes(role);
};

/**
 * Navigation items visible to the given role.
 */
export const getNavigationForRole = (role) => {
  if (!role) {
    return [];
  }

  return NAVIGATION_ITEMS.filter((item) => item.roles.includes(role));
};

/**
 * First accessible route for a role (fallback redirect).
 */
export const getDefaultRouteForRole = (role) => {
  const nav = getNavigationForRole(role);
  return nav[0]?.path ?? ROUTES.DASHBOARD;
};
