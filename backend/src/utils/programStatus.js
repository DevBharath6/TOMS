/**
 * Program lifecycle statuses (Phase A).
 */
export const PROGRAM_LIFECYCLE_STATUSES = [
  "draft",
  "active",
  "on_hold",
  "completed",
  "archived",
];

/** Legacy DB values → canonical lifecycle status. */
export const LEGACY_PROGRAM_STATUS_MAP = {
  planned: "active",
  upcoming: "active",
  in_progress: "active",
  running: "active",
  delayed: "active",
  paused: "on_hold",
  cancelled: "archived",
  completed: "completed",
  on_hold: "on_hold",
  draft: "draft",
  active: "active",
  archived: "archived",
};

export const normalizeProgramStatus = (status) =>
  LEGACY_PROGRAM_STATUS_MAP[status] || status || "draft";

/** Programs that allow new session scheduling. */
export const SCHEDULABLE_PROGRAM_STATUSES = ["active"];

export const isProgramArchived = (status) => normalizeProgramStatus(status) === "archived";
