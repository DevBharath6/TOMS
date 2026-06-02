import OrganizationSettings from "../../models/OrganizationSettings.model.js";

const SINGLETON_KEY = "default";

const DEFAULTS = {
  organizationName: "Training Operations",
  logoUrl: "",
  primaryThemeColor: "#2563eb",
  timezone: "Asia/Kolkata",
  defaultSessionDurationMinutes: 60,
  calendarDefaultView: "timeGridWeek",
  sessionReminderHours: 24,
  passwordMinLength: 8,
  sessionTimeoutMinutes: 480,
};

export const getOrganizationSettings = async () => {
  let settings = await OrganizationSettings.findOne({ singletonKey: SINGLETON_KEY });

  if (!settings) {
    settings = await OrganizationSettings.create({ singletonKey: SINGLETON_KEY, ...DEFAULTS });
  }

  return settings;
};

export const updateOrganizationSettings = async (data, userId) => {
  const settings = await getOrganizationSettings();

  if (data.organizationName !== undefined) {
    settings.organizationName = data.organizationName.trim();
  }
  if (data.logoUrl !== undefined) {
    settings.logoUrl = data.logoUrl.trim();
  }
  if (data.primaryThemeColor !== undefined) {
    settings.primaryThemeColor = data.primaryThemeColor.trim();
  }
  if (data.timezone !== undefined) {
    settings.timezone = data.timezone.trim();
  }
  if (data.defaultSessionDurationMinutes !== undefined) {
    settings.defaultSessionDurationMinutes = data.defaultSessionDurationMinutes;
  }
  if (data.calendarDefaultView !== undefined) {
    settings.calendarDefaultView = data.calendarDefaultView;
  }
  if (data.sessionReminderHours !== undefined) {
    settings.sessionReminderHours = data.sessionReminderHours;
  }
  if (data.passwordMinLength !== undefined) {
    settings.passwordMinLength = data.passwordMinLength;
  }
  if (data.sessionTimeoutMinutes !== undefined) {
    settings.sessionTimeoutMinutes = data.sessionTimeoutMinutes;
  }

  settings.updatedBy = userId;
  await settings.save();

  return settings;
};
