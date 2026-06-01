import { ApiError } from "../../utils/ApiError.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateEmail = (email) => {
  if (!email || typeof email !== "string" || !email.trim()) {
    throw new ApiError(400, "Email is required");
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    throw new ApiError(400, "Please provide a valid email address");
  }
  return email.trim().toLowerCase();
};

const validatePassword = (password, fieldName = "Password") => {
  if (!password || typeof password !== "string") {
    throw new ApiError(400, `${fieldName} is required`);
  }
  if (password.length < 8) {
    throw new ApiError(400, `${fieldName} must be at least 8 characters`);
  }
  return password;
};

export const validateLogin = (req, _res, next) => {
  try {
    req.body.email = validateEmail(req.body.email);
    req.body.password = validatePassword(req.body.password);
    next();
  } catch (error) {
    next(error);
  }
};

export const validateChangePassword = (req, _res, next) => {
  try {
    req.body.currentPassword = validatePassword(
      req.body.currentPassword,
      "Current password"
    );
    req.body.newPassword = validatePassword(req.body.newPassword, "New password");

    if (req.body.currentPassword === req.body.newPassword) {
      throw new ApiError(400, "New password must be different from current password");
    }

    next();
  } catch (error) {
    next(error);
  }
};
