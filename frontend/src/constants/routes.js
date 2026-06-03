/**
 * Application route paths.
 * @see docs/FRONTEND_ARCHITECTURE_v1.md
 */
export const ROUTES = {
  LOGIN: "/login",
  DASHBOARD: "/dashboard",
  PROGRAMS: "/programs",
  PROGRAM_CREATE: "/programs/create",
  PROGRAM_DETAIL: "/programs/:id",
  PROGRAM_EDIT: "/programs/:id/edit",
  CLIENTS: "/clients",
  CLIENT_DETAIL: "/clients/:id",
  TRAINERS: "/trainers",
  TRAINER_CREATE: "/trainers/create",
  TRAINER_DETAIL: "/trainers/:id",
  TRAINER_EDIT: "/trainers/:id/edit",
  ROOMS: "/rooms",
  ROOM_DETAIL: "/rooms/:id",
  SESSIONS: "/sessions",
  SESSION_CREATE: "/sessions/create",
  SESSION_DETAIL: "/sessions/:id",
  SESSION_EDIT: "/sessions/:id/edit",
  CALENDAR: "/calendar",
  RUNBOOKS: "/runbooks",
  RUNBOOK_IMPORT: "/runbooks/import",
  RUNBOOK_DETAIL: "/runbooks/:id",
  LEAVES: "/leaves",
  REPORTS: "/reports",
  SETTINGS: "/settings",
  USERS: "/users",
  PROFILE: "/profile",
  CHANGE_PASSWORD: "/change-password",
  MY_PROGRAMS: "/my-programs",
  MY_SESSIONS: "/my-sessions",
  MY_RUNBOOKS: "/my-runbooks",
  UNAUTHORIZED: "/unauthorized",
  STUDENT_PORTAL: "/portal",
};

export const PUBLIC_ROUTES = [ROUTES.LOGIN, ROUTES.STUDENT_PORTAL];
