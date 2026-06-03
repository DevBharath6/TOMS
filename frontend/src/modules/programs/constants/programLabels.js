export const programModes = ["online", "offline", "hybrid"];

export const deliveryUnits = ["hours", "days", "months"];
export const sessionFrequencies = ["daily", "weekdays", "alternate_days", "custom"];

/** Canonical program lifecycle statuses (Phase A). */
export const programStatuses = [
  "draft",
  "active",
  "on_hold",
  "completed",
  "archived",
];

export const programHealthStatuses = ["healthy", "at_risk", "delayed"];

export const communityLinkFields = [
  {
    key: "whatsapp",
    label: "WhatsApp",
    placeholder: "https://chat.whatsapp.com/…",
    hint: "Group or community invite link",
  },
  {
    key: "telegram",
    label: "Telegram",
    placeholder: "https://t.me/…",
    hint: "Channel or group link",
  },
  {
    key: "discord",
    label: "Discord",
    placeholder: "https://discord.gg/…",
    hint: "Server invite link",
  },
  {
    key: "communityUrl",
    label: "Community URL",
    placeholder: "https://…",
    hint: "Optional general community or LMS link",
  },
];

export const defaultCommunityLinks = {
  whatsapp: "",
  telegram: "",
  discord: "",
  communityUrl: "",
};

export const defaultWorkingDays = {
  monday: true,
  tuesday: true,
  wednesday: true,
  thursday: true,
  friday: true,
  saturday: true,
  sunday: false,
};

export const workingDayKeys = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

export const deliveryUnitLabels = {
  hours: "Hours",
  days: "Days",
  months: "Months",
};

export const sessionFrequencyLabels = {
  daily: "Daily",
  weekdays: "Weekdays (Mon–Fri)",
  alternate_days: "Alternate days",
  custom: "Custom (working days only)",
};

export const programStatusLabels = {
  draft: "Draft",
  active: "Active",
  on_hold: "On hold",
  completed: "Completed",
  archived: "Archived",
  // Legacy display
  planned: "Active",
  in_progress: "Active",
  delayed: "Active",
  cancelled: "Archived",
  upcoming: "Active",
  running: "Active",
  paused: "On hold",
};

export const programHealthLabels = {
  healthy: "Healthy",
  at_risk: "At risk",
  delayed: "Delayed",
};

/** Map API/legacy status to canonical for UI logic. */
export const normalizeProgramStatusLabel = (status) => {
  const map = {
    planned: "active",
    in_progress: "active",
    delayed: "active",
    upcoming: "active",
    running: "active",
    paused: "on_hold",
    cancelled: "archived",
  };
  return map[status] || status || "draft";
};

export const formatCommitment = (value, unit) => {
  if (value == null) return "—";
  if (unit === "hours") return `${value} Hours`;
  if (unit === "days") return `${value} Days`;
  if (unit === "months") return `${value} Months`;
  return String(value);
};

export const formatDailyAllocation = (value, unit) => {
  if (value == null) return "—";
  if (unit === "hours") return `${value} Hours per day`;
  if (unit === "days") return `${value} Day(s) per day`;
  return `${value} per day`;
};

export const getCommitmentFieldLabel = (unit) => {
  if (unit === "hours") return "Total hours committed";
  if (unit === "days") return "Total training days";
  if (unit === "months") return "Duration (months)";
  return "Commitment";
};

export const getCommitmentFieldHint = (unit) => {
  if (unit === "hours") return "e.g. 40 for a 40-hour program";
  if (unit === "days") return "e.g. 20 for a 20-day program";
  if (unit === "months") return "e.g. 3 for a three-month internship";
  return "";
};

export const getDailyAllocationLabel = (unit) => {
  if (unit === "hours") return "Hours per working day";
  if (unit === "days") return "Training days per working day";
  return "Daily allocation";
};
