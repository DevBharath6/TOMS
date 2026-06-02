import User from "../models/User.model.js";

export const generateUserEmployeeId = async () => {
  const count = await User.countDocuments({ employeeId: { $exists: true, $ne: "" } });
  return `EMP-${String(count + 1).padStart(5, "0")}`;
};
