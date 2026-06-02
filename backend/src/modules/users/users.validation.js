import mongoose from "mongoose";

const ROLES = ["super_admin", "operations", "trainer", "sales"];

export const validateListUsers = (req, res, next) => {
  const page = Number(req.query.page);
  const limit = Number(req.query.limit);
  if (req.query.page && (!Number.isFinite(page) || page < 1)) {
    return res.status(400).json({ success: false, message: "Invalid page" });
  }
  if (req.query.limit && (!Number.isFinite(limit) || limit < 1 || limit > 100)) {
    return res.status(400).json({ success: false, message: "Invalid limit" });
  }
  if (req.query.role && !ROLES.includes(req.query.role)) {
    return res.status(400).json({ success: false, message: "Invalid role filter" });
  }
  next();
};

export const validateUserId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid user id" });
  }
  next();
};

export const validateCreateUser = (req, res, next) => {
  const { firstName, lastName, email, role, phone } = req.body;

  if (!firstName?.trim() || !lastName?.trim()) {
    return res.status(400).json({ success: false, message: "First and last name are required" });
  }
  if (!email?.trim()) {
    return res.status(400).json({ success: false, message: "Email is required" });
  }
  if (!role || !ROLES.includes(role)) {
    return res.status(400).json({ success: false, message: "Valid role is required" });
  }
  if (role === "super_admin") {
    return res.status(400).json({
      success: false,
      message: "Super admin accounts cannot be created via this endpoint",
    });
  }
  if (phone !== undefined && typeof phone !== "string") {
    return res.status(400).json({ success: false, message: "Phone must be a string" });
  }
  next();
};

export const validateUpdateUser = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid user id" });
  }
  const { role, email } = req.body;
  if (role !== undefined && !ROLES.includes(role)) {
    return res.status(400).json({ success: false, message: "Invalid role" });
  }
  if (role === "super_admin") {
    return res.status(400).json({ success: false, message: "Cannot assign super_admin role" });
  }
  if (email !== undefined && typeof email !== "string") {
    return res.status(400).json({ success: false, message: "Email must be a string" });
  }
  next();
};

export const validateUserStatus = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid user id" });
  }
  if (typeof req.body.isActive !== "boolean") {
    return res.status(400).json({ success: false, message: "isActive must be a boolean" });
  }
  next();
};
