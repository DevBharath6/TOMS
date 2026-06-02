export const sessionStatuses = ["scheduled", "completed", "cancelled", "rescheduled"];
export const deliveryModes = ["online", "offline", "hybrid"];
export const attendanceStatuses = ["not_marked", "marked"];

export const sessionStatusLabels = {
  scheduled: "Scheduled",
  completed: "Completed",
  cancelled: "Cancelled",
  rescheduled: "Rescheduled",
};

export const sessionStatusVariants = {
  scheduled: "secondary",
  completed: "success",
  cancelled: "destructive",
  rescheduled: "warning",
};

export const deliveryModeLabels = {
  online: "Online",
  offline: "Offline",
  hybrid: "Hybrid",
};

export const attendanceStatusLabels = {
  not_marked: "Not marked",
  marked: "Marked",
};

export const SYSTEM_TIMEZONE_LABEL = "IST (Asia/Kolkata)";

/** Normalize browser or API times to HH:mm for validation and API payloads. */
export const normalizeTime = (time) => {
  if (!time) return "";
  const match = String(time).trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return String(time).trim();
  return `${match[1].padStart(2, "0")}:${match[2]}`;
};

export const formatSessionDateIst = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatSessionDateTimeIst = (date, time) => {
  if (!date) return "—";
  const datePart = formatSessionDateIst(date);
  return time ? `${datePart} · ${time} IST` : datePart;
};
