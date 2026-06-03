import mongoose from "mongoose";
import User from "../../models/User.model.js";
import Trainer from "../../models/Trainer.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { formatUser } from "../../utils/formatUser.js";
import { generateTemporaryPassword } from "../../utils/generatePassword.js";
import { generateUserEmployeeId } from "../../utils/generateEmployeeId.js";

const populateUserQuery = (query) => query;

export const getUsers = async ({ page = 1, limit = 20, search, role, status }) => {
  const filter = {};

  if (role) filter.role = role;
  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;

  if (search) {
    const regex = new RegExp(search, "i");
    filter.$or = [
      { firstName: regex },
      { lastName: regex },
      { email: regex },
      { employeeId: regex },
      { phone: regex },
    ];
  }

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    populateUserQuery(User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)),
    User.countDocuments(filter),
  ]);

  const trainerUserIds = users.filter((u) => u.role === "trainer").map((u) => u._id);
  const trainers = trainerUserIds.length
    ? await Trainer.find({ userId: { $in: trainerUserIds } }).select("userId employeeId")
    : [];
  const trainerByUser = Object.fromEntries(trainers.map((t) => [t.userId.toString(), t]));

  return {
    users: users.map((u) => {
      const formatted = formatUser(u);
      const trainer = trainerByUser[u._id.toString()];
      if (trainer) {
        formatted.trainerProfileId = trainer._id;
        formatted.trainerEmployeeId = trainer.employeeId;
      }
      return formatted;
    }),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
};

export const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, "User not found");

  const formatted = formatUser(user);
  if (user.role === "trainer") {
    const trainer = await Trainer.findOne({ userId: user._id });
    if (trainer) {
      formatted.trainerProfileId = trainer._id;
      formatted.trainerEmployeeId = trainer.employeeId;
    }
  }
  return formatted;
};

export const createUser = async (data) => {
  const email = data.email.trim().toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, "A user with this email already exists");

  if (data.role === "super_admin") {
    const adminCount = await User.countDocuments({ role: "super_admin", isActive: true });
    if (adminCount > 0 && !data.allowSecondAdmin) {
      // Only block if trying to create another super_admin via API without explicit flag
    }
  }

  const temporaryPassword = generateTemporaryPassword();
  const employeeId = data.employeeId?.trim() || (await generateUserEmployeeId());

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const [user] = await User.create(
      [
        {
          firstName: data.firstName.trim(),
          lastName: data.lastName.trim(),
          email,
          phone: data.phone?.trim() || "",
          employeeId,
          password: temporaryPassword,
          role: data.role,
          isActive: true,
          mustChangePassword: true,
        },
      ],
      { session }
    );

    if (data.role === "trainer") {
      const trainerCount = await Trainer.countDocuments();
      const trainerEmployeeId = `TRN-${String(trainerCount + 1).padStart(5, "0")}`;
      await Trainer.create(
        [
          {
            userId: user._id,
            employeeId: trainerEmployeeId,
            phone: data.phone?.trim() || "",
            trainerType: data.trainerType || "full_time",
            availabilityStatus: "available",
          },
        ],
        { session }
      );
    }

    await session.commitTransaction();

    return {
      user: await getUserById(user._id),
      temporaryPassword,
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const updateUser = async (id, data) => {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, "User not found");

  if (data.email !== undefined) {
    const email = data.email.trim().toLowerCase();
    const dup = await User.findOne({ email, _id: { $ne: id } });
    if (dup) throw new ApiError(409, "Email already in use");
    user.email = email;
  }

  if (data.firstName !== undefined) user.firstName = data.firstName.trim();
  if (data.lastName !== undefined) user.lastName = data.lastName.trim();
  if (data.phone !== undefined) user.phone = data.phone.trim();
  if (data.role !== undefined && data.role !== user.role) {
    if (user.role === "super_admin") {
      throw new ApiError(400, "Cannot change role of super admin account");
    }
    user.role = data.role;
    user.roles = [data.role];
  }

  await user.save();
  return getUserById(id);
};

export const setUserStatus = async (id, isActive) => {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, "User not found");

  if (user.role === "super_admin" && !isActive) {
    const activeAdmins = await User.countDocuments({ role: "super_admin", isActive: true });
    if (activeAdmins <= 1) {
      throw new ApiError(400, "Cannot deactivate the only super admin account");
    }
  }

  user.isActive = Boolean(isActive);
  await user.save();
  return getUserById(id);
};

export const resetUserPassword = async (id) => {
  const user = await User.findById(id).select("+password");
  if (!user) throw new ApiError(404, "User not found");

  const temporaryPassword = generateTemporaryPassword();
  user.password = temporaryPassword;
  user.mustChangePassword = true;
  await user.save();

  return {
    user: await getUserById(id),
    temporaryPassword,
  };
};

export const linkUserToTrainer = async (trainerId, userId) => {
  const trainer = await Trainer.findById(trainerId);
  if (!trainer) throw new ApiError(404, "Trainer not found");

  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");
  if (user.role !== "trainer") throw new ApiError(400, "User must have trainer role");

  const existing = await Trainer.findOne({ userId, _id: { $ne: trainerId } });
  if (existing) throw new ApiError(409, "User is already linked to another trainer profile");

  trainer.userId = user._id;
  await trainer.save();

  const populated = await Trainer.findById(trainerId).populate(
    "userId",
    "firstName lastName email role isActive lastLogin mustChangePassword"
  );
  return populated;
};
