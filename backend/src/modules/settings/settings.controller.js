import * as settingsService from "./settings.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const getBranding = asyncHandler(async (_req, res) => {
  const settings = await settingsService.getOrganizationSettings();

  res.status(200).json({
    success: true,
    message: "Branding retrieved successfully",
    data: {
      organizationName: settings.organizationName,
      logoUrl: settings.logoUrl,
      primaryThemeColor: settings.primaryThemeColor,
      timezone: settings.timezone,
    },
  });
});

export const getSettings = asyncHandler(async (_req, res) => {
  const settings = await settingsService.getOrganizationSettings();

  res.status(200).json({
    success: true,
    message: "Settings retrieved successfully",
    data: { settings },
  });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.updateOrganizationSettings(req.body, req.user._id);

  res.status(200).json({
    success: true,
    message: "Settings updated successfully",
    data: { settings },
  });
});
