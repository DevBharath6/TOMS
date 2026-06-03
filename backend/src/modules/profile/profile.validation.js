export const validateUpdateProfile = (req, res, next) => {
  const { firstName, lastName, phone } = req.body;
  const errors = [];

  if (firstName !== undefined && (typeof firstName !== "string" || !firstName.trim())) {
    errors.push("firstName must be a non-empty string");
  }
  if (lastName !== undefined && (typeof lastName !== "string" || !lastName.trim())) {
    errors.push("lastName must be a non-empty string");
  }
  if (phone !== undefined && typeof phone !== "string") {
    errors.push("phone must be a string");
  }

  if (errors.length) {
    return res.status(400).json({ success: false, message: "Validation failed", errors });
  }

  if (firstName !== undefined) req.body.firstName = firstName.trim();
  if (lastName !== undefined) req.body.lastName = lastName.trim();
  if (phone !== undefined) req.body.phone = phone.trim();

  next();
};
