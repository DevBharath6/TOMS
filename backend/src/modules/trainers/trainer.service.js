import mongoose from "mongoose";
import Trainer from "../../models/Trainer.model.js";
import User from "../../models/User.model.js";
import Program from "../../models/Program.model.js";
import { ApiError } from "../../utils/ApiError.js";

const DEFAULT_TRAINER_PASSWORD = "ChangeMe@123";

const splitFullName = (fullName) => {
  const trimmed = fullName.trim();
  const parts = trimmed.split(/\s+/);
  const firstName = parts[0] || "";
  const lastName = parts.length > 1 ? parts.slice(1).join(" ") : "—";

  return { firstName, lastName };
};

const generateEmployeeId = async () => {
  const count = await Trainer.countDocuments();
  return `TRN-${String(count + 1).padStart(5, "0")}`;
};

const formatTrainer = (trainer) => {
  const doc = trainer.toObject ? trainer.toObject() : trainer;
  const user = doc.userId;

  const firstName = user?.firstName ?? "";
  const lastName = user?.lastName ?? "";

  const fullName =
    lastName && lastName !== "—"
      ? `${firstName} ${lastName}`.trim()
      : firstName;

  return {
    ...doc,
    fullName,
    email: user?.email ?? "",
    firstName,
    lastName,
    userId: user?._id ?? doc.userId,
    linkedUser: user
      ? {
          _id: user._id,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
          lastLogin: user.lastLogin,
          mustChangePassword: user.mustChangePassword,
        }
      : null,
  };
};

const populateTrainerQuery = (query) =>
  query.populate(
    "userId",
    "firstName lastName email role isActive lastLogin mustChangePassword employeeId phone"
  );

export const getTrainers = async ({
  page,
  limit,
  search,
  trainerType,
  availabilityStatus,
}) => {
  const filter = {};

  if (trainerType) {
    filter.trainerType = trainerType;
  }

  if (availabilityStatus) {
    filter.availabilityStatus = availabilityStatus;
  }

  if (search) {
    const regex = new RegExp(search, "i");
    const matchingUsers = await User.find({
      role: "trainer",
      $or: [{ firstName: regex }, { lastName: regex }, { email: regex }],
    }).select("_id");

    const userIds = matchingUsers.map((u) => u._id);

    filter.$or = [
      { employeeId: regex },
      { phone: regex },
      { alternatePhone: regex },
      { skills: regex },
    ];

    if (userIds.length) {
      filter.$or.push({ userId: { $in: userIds } });
    }
  }

  const skip = (page - 1) * limit;

  const [trainers, total] = await Promise.all([
    populateTrainerQuery(
      Trainer.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)
    ),
    Trainer.countDocuments(filter),
  ]);

  return {
    trainers: trainers.map(formatTrainer),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

export const getTrainerById = async (id) => {
  const trainer = await populateTrainerQuery(Trainer.findById(id));

  if (!trainer) {
    throw new ApiError(404, "Trainer not found");
  }

  return formatTrainer(trainer);
};

export const createTrainer = async (data) => {
  const email = data.email.trim().toLowerCase();
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(409, "A user with this email already exists");
  }

  const { firstName, lastName } = splitFullName(data.fullName);
  const employeeId = data.employeeId?.trim() || (await generateEmployeeId());

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const [user] = await User.create(
      [
        {
          firstName,
          lastName,
          email,
          password: data.password || DEFAULT_TRAINER_PASSWORD,
          role: "trainer",
          isActive: true,
        },
      ],
      { session }
    );

    const [trainer] = await Trainer.create(
      [
        {
          userId: user._id,
          employeeId,
          phone: data.phone?.trim() || "",
          alternatePhone: data.alternatePhone?.trim() || "",
          trainerType: data.trainerType || "full_time",
          skills: data.skills || [],
          experience: data.experience ?? undefined,
          availabilityStatus: data.availabilityStatus || "available",
          notes: data.notes?.trim() || "",
        },
      ],
      { session }
    );

    await session.commitTransaction();

    const populated = await populateTrainerQuery(Trainer.findById(trainer._id));
    return formatTrainer(populated);
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const updateTrainer = async (id, data) => {
  const trainer = await Trainer.findById(id).populate(
    "userId",
    "firstName lastName email role"
  );

  if (!trainer) {
    throw new ApiError(404, "Trainer not found");
  }

  const user = trainer.userId;

  if (!user || user.role !== "trainer") {
    throw new ApiError(404, "Trainer user account not found");
  }

  if (data.email !== undefined) {
    const email = data.email.trim().toLowerCase();
    const duplicate = await User.findOne({ email, _id: { $ne: user._id } });

    if (duplicate) {
      throw new ApiError(409, "A user with this email already exists");
    }

    user.email = email;
  }

  if (data.fullName !== undefined) {
    const { firstName, lastName } = splitFullName(data.fullName);
    user.firstName = firstName;
    user.lastName = lastName;
  }

  await user.save();

  if (data.employeeId !== undefined) trainer.employeeId = data.employeeId.trim();
  if (data.phone !== undefined) trainer.phone = data.phone.trim();
  if (data.alternatePhone !== undefined) {
    trainer.alternatePhone = data.alternatePhone.trim();
  }
  if (data.trainerType !== undefined) trainer.trainerType = data.trainerType;
  if (data.skills !== undefined) trainer.skills = data.skills;
  if (data.experience !== undefined) {
    trainer.experience = data.experience === "" ? undefined : Number(data.experience);
  }
  if (data.availabilityStatus !== undefined) {
    trainer.availabilityStatus = data.availabilityStatus;
  }
  if (data.notes !== undefined) trainer.notes = data.notes.trim();

  await trainer.save();

  const populated = await populateTrainerQuery(Trainer.findById(trainer._id));
  return formatTrainer(populated);
};

export const getTrainerPrograms = async (trainerId) => {
  const trainer = await Trainer.findById(trainerId);

  if (!trainer) {
    throw new ApiError(404, "Trainer not found");
  }

  const programs = await Program.find({
    $or: [{ primaryTrainerId: trainerId }, { trainerIds: trainerId }],
  })
    .sort({ startDate: -1 })
    .populate("clientId", "clientName clientCode")
    .select(
      "programCode programName status mode startDate endDate committedHours completedHours clientId"
    );

  return programs;
};

export const assertTrainerAccess = async (trainerId, user) => {
  const trainer = await Trainer.findById(trainerId);

  if (!trainer) {
    throw new ApiError(404, "Trainer not found");
  }

  const isAdminOrOps = ["super_admin", "operations"].includes(user.role);

  if (isAdminOrOps) {
    return trainer;
  }

  if (user.role === "trainer" && trainer.userId.toString() === user._id.toString()) {
    return trainer;
  }

  throw new ApiError(403, "You do not have permission to view this trainer");
};
