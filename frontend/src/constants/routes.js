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
  CALENDAR: "/calendar",
  RUNBOOKS: "/runbooks",
  LEAVES: "/leaves",
  REPORTS: "/reports",
  SETTINGS: "/settings",
  MY_PROGRAMS: "/my-programs",
  MY_SESSIONS: "/my-sessions",
  MY_RUNBOOKS: "/my-runbooks",
  UNAUTHORIZED: "/unauthorized",
};

export const PUBLIC_ROUTES = [ROUTES.LOGIN];
