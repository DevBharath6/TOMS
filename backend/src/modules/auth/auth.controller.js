import * as authService from "./auth.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body);

  res.status(200).json({
    success: true,
    data,
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user._id);

  res.status(200).json({
    success: true,
    message: "User retrieved successfully",
    data: { user },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user._id, req.body);

  res.status(200).json({
    success: true,
    message: "Password changed successfully",
    data: {},
  });
});
