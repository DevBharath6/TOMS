import * as profileService from "./profile.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const getProfile = asyncHandler(async (req, res) => {
  const data = await profileService.getProfile(req.user._id);

  res.status(200).json({
    success: true,
    message: "Profile retrieved successfully",
    data,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const data = await profileService.updateProfile(req.user._id, req.body);

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    data,
  });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  const data = await profileService.uploadProfileAvatar(req.user._id, req.file);

  res.status(200).json({
    success: true,
    message: "Avatar uploaded successfully",
    data,
  });
});

export const removeAvatar = asyncHandler(async (req, res) => {
  const data = await profileService.removeProfileAvatar(req.user._id);

  res.status(200).json({
    success: true,
    message: "Avatar removed",
    data,
  });
});
