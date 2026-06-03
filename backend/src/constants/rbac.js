/** Backend permission keys — keep aligned with frontend/src/constants/rbac.js */

export const ROLES = ["super_admin", "operations", "trainer", "sales"];

const p = (module, action) => `${module}:${action}`;

export const PERMISSIONS = {
  PROGRAMS_VIEW: p("programs", "view"),
  PROGRAMS_CREATE: p("programs", "create"),
  PROGRAMS_EDIT: p("programs", "edit"),
  SESSIONS_VIEW: p("sessions", "view"),
  SESSIONS_CREATE: p("sessions", "create"),
  SESSIONS_EDIT: p("sessions", "edit"),
  USERS_VIEW: p("users", "view"),
  USERS_CREATE: p("users", "create"),
  USERS_EDIT: p("users", "edit"),
  SETTINGS_VIEW: p("settings", "view"),
  SETTINGS_EDIT: p("settings", "edit"),
};

const ALL = Object.values(PERMISSIONS);

const OPS = ALL.filter(
  (key) => !key.startsWith("settings:") && !key.startsWith("users:")
);

const TRAINER = [PERMISSIONS.PROGRAMS_VIEW, PERMISSIONS.SESSIONS_VIEW, PERMISSIONS.SESSIONS_EDIT];

const SALES = [];

export const ROLE_PERMISSIONS = {
  super_admin: ALL,
  operations: OPS,
  trainer: TRAINER,
  sales: SALES,
};

export const resolveUserRoles = (user) => {
  if (!user) return [];
  if (user.roles?.length) return user.roles;
  return user.role ? [user.role] : [];
};

export const hasPermission = (roles, permission) => {
  const roleList = Array.isArray(roles) ? roles : [roles];
  return roleList.some((role) => ROLE_PERMISSIONS[role]?.includes(permission));
};
