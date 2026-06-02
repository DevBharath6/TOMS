import * as usersService from "./users.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const getUsers = asyncHandler(async (req, res) => {
  const data = await usersService.getUsers({
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
    search: req.query.search,
    role: req.query.role,
    status: req.query.status,
  });

  res.status(200).json({
    success: true,
    message: "Users retrieved successfully",
    data,
  });
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await usersService.getUserById(req.params.id);
  res.status(200).json({
    success: true,
    message: "User retrieved successfully",
    data: { user },
  });
});

export const createUser = asyncHandler(async (req, res) => {
  const result = await usersService.createUser(req.body);
  res.status(201).json({
    success: true,
    message: "User created successfully",
    data: result,
  });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await usersService.updateUser(req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: "User updated successfully",
    data: { user },
  });
});

export const setUserStatus = asyncHandler(async (req, res) => {
  const user = await usersService.setUserStatus(req.params.id, req.body.isActive);
  res.status(200).json({
    success: true,
    message: req.body.isActive ? "User activated" : "User deactivated",
    data: { user },
  });
});

export const resetUserPassword = asyncHandler(async (req, res) => {
  const result = await usersService.resetUserPassword(req.params.id);
  res.status(200).json({
    success: true,
    message: "Password reset successfully",
    data: result,
  });
});
