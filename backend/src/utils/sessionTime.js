/**
 * Session time helpers — Asia/Kolkata (IST, UTC+5:30, no DST).
 */

export const SYSTEM_TIMEZONE = "Asia/Kolkata";
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const pad2 = (n) => String(n).padStart(2, "0");

const parseTimeParts = (timeStr) => {
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(String(timeStr || "").trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return { hours, minutes };
};

const parseDateKey = (value) => {
  if (!value) return null;

  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-").map(Number);
    return { year: y, month: m, day: d };
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const istMs = date.getTime() + IST_OFFSET_MS;
  const ist = new Date(istMs);
  return {
    year: ist.getUTCFullYear(),
    month: ist.getUTCMonth() + 1,
    day: ist.getUTCDate(),
  };
};

export const formatDateKey = ({ year, month, day }) =>
  `${year}-${pad2(month)}-${pad2(day)}`;

/**
 * IST wall-clock date + time → UTC instant.
 */
export const istDateTimeToUtc = (dateInput, timeStr) => {
  const parts = parseDateKey(dateInput);
  const time = parseTimeParts(timeStr);
  if (!parts || !time) return null;

  const utcMs =
    Date.UTC(parts.year, parts.month - 1, parts.day, time.hours, time.minutes, 0, 0) -
    IST_OFFSET_MS;

  return new Date(utcMs);
};

export const utcToIstDateKey = (value) => {
  const parts = parseDateKey(value);
  return parts ? formatDateKey(parts) : null;
};

export const utcToIstTimeString = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const istMs = date.getTime() + IST_OFFSET_MS;
  const ist = new Date(istMs);
  return `${pad2(ist.getUTCHours())}:${pad2(ist.getUTCMinutes())}`;
};

export const istDateOnlyUtc = (dateInput) => istDateTimeToUtc(dateInput, "00:00");

export const timeToMinutes = (timeStr) => {
  const time = parseTimeParts(timeStr);
  if (!time) return null;
  return time.hours * 60 + time.minutes;
};

export const minutesToTime = (minutes) => {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${pad2(hrs)}:${pad2(mins)}`;
};

export const computeDurationHours = (startTime, endTime) => {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  if (start == null || end == null || end <= start) return null;
  return Math.round(((end - start) / 60) * 100) / 100;
};

/**
 * True if [startA,endA) overlaps [startB,endB) on the same IST day.
 */
export const timesOverlap = (startTimeA, endTimeA, startTimeB, endTimeB) => {
  const a0 = timeToMinutes(startTimeA);
  const a1 = timeToMinutes(endTimeA);
  const b0 = timeToMinutes(startTimeB);
  const b1 = timeToMinutes(endTimeB);
  if ([a0, a1, b0, b1].some((v) => v == null)) return false;
  return a0 < b1 && b0 < a1;
};

export const validateSessionTimes = ({ sessionDate, startTime, endTime }) => {
  const errors = [];
  const day = parseDateKey(sessionDate);
  const start = parseTimeParts(startTime);
  const end = parseTimeParts(endTime);

  if (!day) errors.push("Valid session date is required");
  if (!start) errors.push("Valid start time is required (HH:mm)");
  if (!end) errors.push("Valid end time is required (HH:mm)");

  if (start && end && timeToMinutes(endTime) <= timeToMinutes(startTime)) {
    errors.push("End time must be after start time on the same day");
  }

  const startAt = day && start ? istDateTimeToUtc(formatDateKey(day), startTime) : null;
  const endAt = day && end ? istDateTimeToUtc(formatDateKey(day), endTime) : null;

  if (!startAt || !endAt) {
    errors.push("Unable to resolve session schedule in IST");
  }

  return {
    valid: errors.length === 0,
    errors,
    sessionDateUtc: day ? istDateOnlyUtc(formatDateKey(day)) : null,
    startAt,
    endAt,
    durationHours: computeDurationHours(startTime, endTime),
    dateKey: day ? formatDateKey(day) : null,
  };
};
