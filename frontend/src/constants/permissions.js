import {
  BookOpen,
  Calendar,
  CalendarClock,
  DoorOpen,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  Settings,
  UserCircle,
  Users,
  UserCog,
} from "lucide-react";
import { ROLES } from "@/constants/roles";
import { ROUTES } from "@/constants/routes";
import { PERMISSIONS, hasPermission } from "@/constants/rbac";

const ALL_ROLES = [
  ROLES.SUPER_ADMIN,
  ROLES.OPERATIONS,
  ROLES.TRAINER,
  ROLES.SALES,
];

const ADMIN_OPS = [ROLES.SUPER_ADMIN, ROLES.OPERATIONS];

const STUDENT_READERS = [ROLES.SUPER_ADMIN, ROLES.OPERATIONS, ROLES.SALES];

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
  [ROUTES.ROOM_DETAIL]: ADMIN_OPS,
  [ROUTES.SESSIONS]: ADMIN_OPS,
  [ROUTES.SESSION_CREATE]: ADMIN_OPS,
  [ROUTES.SESSION_DETAIL]: [...ADMIN_OPS, ROLES.TRAINER],
  [ROUTES.SESSION_EDIT]: ADMIN_OPS,
  [ROUTES.CALENDAR]: [...ADMIN_OPS, ROLES.TRAINER],
  [ROUTES.RUNBOOKS]: ADMIN_OPS,
  [ROUTES.RUNBOOK_IMPORT]: ADMIN_OPS,
  [ROUTES.RUNBOOK_DETAIL]: [...ADMIN_OPS, ROLES.TRAINER],
  [ROUTES.REPORTS]: [...ADMIN_OPS, ROLES.TRAINER],
  [ROUTES.SETTINGS]: [ROLES.SUPER_ADMIN],
  [ROUTES.USERS]: [ROLES.SUPER_ADMIN],
  [ROUTES.PROFILE]: ALL_ROLES,
  [ROUTES.CHANGE_PASSWORD]: ALL_ROLES,
  [ROUTES.MY_PROGRAMS]: [ROLES.TRAINER],
  [ROUTES.MY_SESSIONS]: [ROLES.TRAINER],
  [ROUTES.MY_RUNBOOKS]: [ROLES.TRAINER],
  [ROUTES.LEAVES]: [ROLES.SUPER_ADMIN, ROLES.OPERATIONS, ROLES.TRAINER],
  [ROUTES.ADVERTISEMENTS]: ADMIN_OPS,
  [ROUTES.ADVERTISEMENT_CREATE]: ADMIN_OPS,
  [ROUTES.ADVERTISEMENT_DETAIL]: ADMIN_OPS,
  [ROUTES.ADVERTISEMENT_EDIT]: ADMIN_OPS,
  [ROUTES.STUDENTS]: STUDENT_READERS,
  [ROUTES.STUDENT_DETAIL]: STUDENT_READERS,
  [ROUTES.STUDENT_CREATE]: ADMIN_OPS,
  [ROUTES.STUDENT_EDIT]: ADMIN_OPS,
  [ROUTES.STUDENT_IMPORT]: ADMIN_OPS,
  [ROUTES.PORTAL]: ALL_ROLES,
  [ROUTES.PORTAL_HOME]: ALL_ROLES,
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
    key: "sessions",
    label: "Sessions",
    path: ROUTES.SESSIONS,
    icon: Calendar,
    roles: ADMIN_OPS,
  },
  {
    key: "calendar",
    label: "Calendar",
    path: ROUTES.CALENDAR,
    icon: CalendarClock,
    roles: ADMIN_OPS,
  },
  {
    key: "runbooks",
    label: "Runbooks",
    path: ROUTES.RUNBOOKS,
    icon: FileText,
    roles: ADMIN_OPS,
  },
  {
    key: "reports",
    label: "Reports",
    path: ROUTES.REPORTS,
    icon: FileText,
    roles: [...ADMIN_OPS, ROLES.TRAINER],
    permission: PERMISSIONS.REPORTS_VIEW,
  },
  {
    key: "users",
    label: "Users",
    path: ROUTES.USERS,
    icon: UserCog,
    permission: PERMISSIONS.USERS_VIEW,
    roles: [ROLES.SUPER_ADMIN],
  },
  {
    key: "settings",
    label: "Settings",
    path: ROUTES.SETTINGS,
    icon: Settings,
    permission: PERMISSIONS.SETTINGS_VIEW,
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
    key: "advertisements",
    label: "Advertisements",
    path: ROUTES.ADVERTISEMENTS,
    icon: Megaphone,
    roles: ADMIN_OPS,
    permission: PERMISSIONS.ADVERTISEMENTS_VIEW,
  },
  {
    key: "students",
    label: "Students",
    path: ROUTES.STUDENTS,
    icon: GraduationCap,
    roles: STUDENT_READERS,
    permission: PERMISSIONS.STUDENTS_VIEW,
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
export const getNavigationForRole = (roleOrUser) => {
  const role = typeof roleOrUser === "string" ? roleOrUser : roleOrUser?.role;
  if (!role) {
    return [];
  }

  return NAVIGATION_ITEMS.filter((item) => {
    if (item.permission) return hasPermission(roleOrUser, item.permission);
    return item.roles?.includes(role);
  });
};

/**
 * First accessible route for a role (fallback redirect).
 */
export const getDefaultRouteForRole = (role) => {
  const nav = getNavigationForRole(role);
  return nav[0]?.path ?? ROUTES.DASHBOARD;
};
