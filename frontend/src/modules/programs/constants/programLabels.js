export const programModes = ["online", "offline", "hybrid"];

export const deliveryUnits = ["hours", "days", "months"];
export const sessionFrequencies = ["daily", "weekdays", "alternate_days", "custom"];
export const programStatuses = [
  "planned",
  "in_progress",
  "on_hold",
  "delayed",
  "completed",
  "cancelled",
];
export const programHealthStatuses = ["healthy", "at_risk", "delayed"];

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
  planned: "Planned",
  in_progress: "In progress",
  on_hold: "On hold",
  delayed: "Delayed",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const programHealthLabels = {
  healthy: "Healthy",
  at_risk: "At risk",
  delayed: "Delayed",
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
