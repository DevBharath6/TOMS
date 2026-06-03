import OrganizationSettings from "../../models/OrganizationSettings.model.js";
import { MEDIA_FOLDERS } from "../../constants/mediaFolders.js";
import {
  clearCloudinaryImage,
  replaceCloudinaryImage,
} from "../../services/mediaUpload.service.js";

const SINGLETON_KEY = "default";

const DEFAULTS = {
  organizationName: "Training Operations",
  logoUrl: "",
  logoPublicId: "",
  portalBannerUrl: "",
  portalBannerPublicId: "",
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
  // logoUrl via upload endpoint preferred; manual URL kept for migration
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

export const uploadOrganizationLogo = async (file, userId) => {
  const settings = await getOrganizationSettings();
  const { url, publicId } = await replaceCloudinaryImage(file, {
    folder: MEDIA_FOLDERS.ORG_LOGO,
    previousPublicId: settings.logoPublicId,
  });

  settings.logoUrl = url;
  settings.logoPublicId = publicId;
  settings.updatedBy = userId;
  await settings.save();
  return settings;
};

export const removeOrganizationLogo = async (userId) => {
  const settings = await getOrganizationSettings();
  await clearCloudinaryImage(settings.logoPublicId);
  settings.logoUrl = "";
  settings.logoPublicId = "";
  settings.updatedBy = userId;
  await settings.save();
  return settings;
};

export const uploadPortalBanner = async (file, userId) => {
  const settings = await getOrganizationSettings();
  const { url, publicId } = await replaceCloudinaryImage(file, {
    folder: MEDIA_FOLDERS.PORTAL_BANNER,
    previousPublicId: settings.portalBannerPublicId,
  });

  settings.portalBannerUrl = url;
  settings.portalBannerPublicId = publicId;
  settings.updatedBy = userId;
  await settings.save();
  return settings;
};

export const removePortalBanner = async (userId) => {
  const settings = await getOrganizationSettings();
  await clearCloudinaryImage(settings.portalBannerPublicId);
  settings.portalBannerUrl = "";
  settings.portalBannerPublicId = "";
  settings.updatedBy = userId;
  await settings.save();
  return settings;
};
