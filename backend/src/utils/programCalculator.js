/**
 * Program planning calculator — working days, holidays, completion estimates.
 * Designed for Sprint 4 session/calendar integration.
 */

export const DELIVERY_UNITS = ["hours", "days", "months"];
export const SESSION_FREQUENCIES = ["daily", "weekdays", "alternate_days", "custom"];

export const DAY_KEYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

export const DEFAULT_WORKING_DAYS = {
  monday: true,
  tuesday: true,
  wednesday: true,
  thursday: true,
  friday: true,
  saturday: true,
  sunday: false,
};

const MAX_CALENDAR_ITERATIONS = 365 * 10;

export const toDateOnly = (value) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
};

export const formatDateKey = (value) => toDateOnly(value).toISOString().split("T")[0];

export const normalizeWorkingDays = (workingDays = {}) => ({
  ...DEFAULT_WORKING_DAYS,
  ...workingDays,
});

const buildHolidaySet = (holidayDates = [], clientHolidayDates = [], trainerLeaveDates = []) => {
  const keys = new Set();

  [...holidayDates, ...clientHolidayDates, ...trainerLeaveDates].forEach((date) => {
    if (date) keys.add(formatDateKey(date));
  });

  return keys;
};

export const isHolidayOrLeave = (date, blockedDateKeys) =>
  blockedDateKeys.has(formatDateKey(date));

/**
 * Whether the calendar date falls on an enabled weekday (e.g. Sunday off when sunday: false).
 * Uses Date.getDay() where 0 = Sunday — aligned with DAY_KEYS order.
 */
export const isWorkingDayOfWeek = (date, workingDays) => {
  const key = DAY_KEYS[date.getDay()];
  return Boolean(workingDays[key]);
};

export const matchesSessionFrequency = (date, startDate, sessionFrequency, workingDayIndex) => {
  if (sessionFrequency === "daily" || sessionFrequency === "custom") {
    return true;
  }

  // Weekdays: delivery only Mon–Fri even if Saturday is enabled in workingDays.
  if (sessionFrequency === "weekdays") {
    const day = date.getDay();
    return day >= 1 && day <= 5;
  }

  if (sessionFrequency === "alternate_days") {
    return workingDayIndex % 2 === 0;
  }

  return true;
};

/**
 * A date counts toward the schedule only if it is an enabled working day,
 * not blocked by holidays/leave, and matches session frequency rules.
 */
export const isEligibleWorkingDay = (date, config) => {
  const {
    workingDays,
    sessionFrequency,
    startDate,
    workingDayIndex,
    blockedDateKeys,
  } = config;

  if (!isWorkingDayOfWeek(date, workingDays)) {
    return false;
  }

  if (isHolidayOrLeave(date, blockedDateKeys)) {
    return false;
  }

  return matchesSessionFrequency(date, startDate, sessionFrequency, workingDayIndex);
};

/**
 * Count eligible working days between start and end (inclusive).
 */
export const countWorkingDaysBetween = (startDate, endDate, options = {}) => {
  const start = toDateOnly(startDate);
  const end = toDateOnly(endDate);

  if (end < start) {
    return 0;
  }

  const workingDays = normalizeWorkingDays(options.workingDays);
  const blockedDateKeys = buildHolidaySet(
    options.holidayDates,
    options.clientHolidayDates,
    options.trainerLeaveDates
  );
  const sessionFrequency = options.sessionFrequency || "daily";

  let count = 0;
  let workingDayIndex = 0;
  const current = new Date(start);

  while (current <= end) {
    if (
      isEligibleWorkingDay(current, {
        workingDays,
        sessionFrequency,
        startDate: start,
        workingDayIndex,
        blockedDateKeys,
      })
    ) {
      count += 1;
      workingDayIndex += 1;
    }

    current.setDate(current.getDate() + 1);
  }

  return count;
};

/**
 * Advance from start until required delivery units are scheduled.
 */
export const advanceByDeliveryUnits = ({
  startDate,
  unitsRequired,
  deliveryUnit,
  dailyAllocation,
  workingDays,
  sessionFrequency,
  holidayDates,
  clientHolidayDates,
  trainerLeaveDates,
}) => {
  const start = toDateOnly(startDate);
  const normalizedWorkingDays = normalizeWorkingDays(workingDays);
  const blockedDateKeys = buildHolidaySet(
    holidayDates,
    clientHolidayDates,
    trainerLeaveDates
  );
  const allocation = Math.max(Number(dailyAllocation) || 1, 0.01);

  let delivered = 0;
  let workingDayIndex = 0;
  let workingDaysCount = 0;
  let lastDeliveryDate = new Date(start);
  const current = new Date(start);
  let iterations = 0;

  while (delivered < unitsRequired && iterations < MAX_CALENDAR_ITERATIONS) {
    if (
      isEligibleWorkingDay(current, {
        workingDays: normalizedWorkingDays,
        sessionFrequency,
        startDate: start,
        workingDayIndex,
        blockedDateKeys,
      })
    ) {
      const increment = deliveryUnit === "hours" ? allocation : 1;
      delivered += increment;
      workingDaysCount += 1;
      workingDayIndex += 1;
      lastDeliveryDate = new Date(current);
    }

    if (delivered < unitsRequired) {
      current.setDate(current.getDate() + 1);
    }

    iterations += 1;
  }

  return {
    estimatedCompletionDate: lastDeliveryDate,
    estimatedWorkingDays: workingDaysCount,
    endDate: lastDeliveryDate,
  };
};

/**
 * Main program planning calculator.
 */
export const calculateProgramPlan = ({
  deliveryUnit = "hours",
  commitmentValue,
  dailyAllocation = 1,
  startDate,
  sessionFrequency = "daily",
  workingDays = DEFAULT_WORKING_DAYS,
  holidayDates = [],
  clientHolidayDates = [],
  trainerLeaveDates = [],
}) => {
  const commitment = Number(commitmentValue);

  if (!startDate || Number.isNaN(commitment) || commitment <= 0) {
    throw new Error("Valid start date and commitment value are required");
  }

  const start = toDateOnly(startDate);
  const normalizedWorkingDays = normalizeWorkingDays(workingDays);

  if (deliveryUnit === "months") {
    const endDate = new Date(start);
    endDate.setMonth(endDate.getMonth() + Math.ceil(commitment));

    const estimatedWorkingDays = countWorkingDaysBetween(start, endDate, {
      workingDays: normalizedWorkingDays,
      sessionFrequency,
      holidayDates,
      clientHolidayDates,
      trainerLeaveDates,
    });

    return {
      deliveryUnit,
      commitmentValue: commitment,
      dailyAllocation: Number(dailyAllocation) || 1,
      estimatedWorkingDays,
      estimatedCompletionDate: endDate,
      endDate,
    };
  }

  const unitsRequired =
    deliveryUnit === "hours"
      ? commitment
      : Math.ceil(commitment);

  const schedule = advanceByDeliveryUnits({
    startDate: start,
    unitsRequired,
    deliveryUnit,
    dailyAllocation,
    workingDays: normalizedWorkingDays,
    sessionFrequency,
    holidayDates,
    clientHolidayDates,
    trainerLeaveDates,
  });

  return {
    deliveryUnit,
    commitmentValue: commitment,
    dailyAllocation: Number(dailyAllocation) || 1,
    ...schedule,
  };
};
