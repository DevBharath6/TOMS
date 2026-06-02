const HEX_COLOR = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

const CALENDAR_VIEWS = ["timeGridWeek", "timeGridDay", "dayGridMonth"];

export const validateUpdateSettings = (req, res, next) => {
  const {
    organizationName,
    logoUrl,
    primaryThemeColor,
    defaultSessionDurationMinutes,
    calendarDefaultView,
    sessionReminderHours,
    passwordMinLength,
    sessionTimeoutMinutes,
  } = req.body;

  if (organizationName !== undefined && typeof organizationName !== "string") {
    return res.status(400).json({ success: false, message: "organizationName must be a string" });
  }

  if (logoUrl !== undefined && typeof logoUrl !== "string") {
    return res.status(400).json({ success: false, message: "logoUrl must be a string" });
  }

  if (primaryThemeColor !== undefined) {
    if (typeof primaryThemeColor !== "string" || !HEX_COLOR.test(primaryThemeColor.trim())) {
      return res.status(400).json({
        success: false,
        message: "primaryThemeColor must be a valid hex color (e.g. #2563eb)",
      });
    }
  }

  if (defaultSessionDurationMinutes !== undefined) {
    const n = Number(defaultSessionDurationMinutes);
    if (!Number.isFinite(n) || n < 15 || n > 480) {
      return res.status(400).json({
        success: false,
        message: "defaultSessionDurationMinutes must be between 15 and 480",
      });
    }
    req.body.defaultSessionDurationMinutes = n;
  }

  if (calendarDefaultView !== undefined) {
    if (!CALENDAR_VIEWS.includes(calendarDefaultView)) {
      return res.status(400).json({
        success: false,
        message: `calendarDefaultView must be one of: ${CALENDAR_VIEWS.join(", ")}`,
      });
    }
  }

  if (sessionReminderHours !== undefined) {
    const n = Number(sessionReminderHours);
    if (!Number.isFinite(n) || n < 0 || n > 72) {
      return res.status(400).json({
        success: false,
        message: "sessionReminderHours must be between 0 and 72",
      });
    }
    req.body.sessionReminderHours = n;
  }

  if (passwordMinLength !== undefined) {
    const n = Number(passwordMinLength);
    if (!Number.isFinite(n) || n < 8 || n > 32) {
      return res.status(400).json({
        success: false,
        message: "passwordMinLength must be between 8 and 32",
      });
    }
    req.body.passwordMinLength = n;
  }

  if (sessionTimeoutMinutes !== undefined) {
    const n = Number(sessionTimeoutMinutes);
    if (!Number.isFinite(n) || n < 15 || n > 480) {
      return res.status(400).json({
        success: false,
        message: "sessionTimeoutMinutes must be between 15 and 480",
      });
    }
    req.body.sessionTimeoutMinutes = n;
  }

  next();
};
