import Program from "../../models/Program.model.js";
import Client from "../../models/Client.model.js";
import Trainer from "../../models/Trainer.model.js";
import User from "../../models/User.model.js";
import { ApiError } from "../../utils/ApiError.js";

const generateProgramCode = async () => {
  const count = await Program.countDocuments();
  return `PRG-${String(count + 1).padStart(5, "0")}`;
};

const populateProgramQuery = (query) =>
  query
    .populate("clientId", "clientName clientCode location status")
    .populate({
      path: "primaryTrainerId",
      populate: { path: "userId", select: "firstName lastName email" },
    })
    .populate({
      path: "trainerIds",
      populate: { path: "userId", select: "firstName lastName email" },
    })
    .populate("createdBy", "firstName lastName email");

const ensureTrainerProfile = async (trainerOrUserId) => {
  if (!trainerOrUserId) return null;

  let trainer = await Trainer.findById(trainerOrUserId);
  if (trainer) return trainer._id;

  const user = await User.findOne({ _id: trainerOrUserId, role: "trainer", isActive: true });
  if (!user) {
    throw new ApiError(400, "Invalid primary trainer selected");
  }

  trainer = await Trainer.findOne({ userId: user._id });
  if (!trainer) {
    trainer = await Trainer.create({ userId: user._id });
  }

  return trainer._id;
};

const syncTrainerIds = (program, primaryTrainerId) => {
  const ids = new Set((program.trainerIds || []).map((id) => id.toString()));

  if (primaryTrainerId) {
    ids.add(primaryTrainerId.toString());
    program.primaryTrainerId = primaryTrainerId;
  }

  program.trainerIds = Array.from(ids);
};

const recalculateHours = (program) => {
  program.remainingHours = Math.max(program.committedHours - (program.completedHours || 0), 0);
};

export const getFormOptions = async () => {
  const [clients, trainerUsers] = await Promise.all([
    Client.find({ status: "active" }).sort({ clientName: 1 }).select("clientName clientCode"),
    User.find({ role: "trainer", isActive: true })
      .sort({ firstName: 1 })
      .select("firstName lastName email"),
  ]);

  const trainers = await Promise.all(
    trainerUsers.map(async (user) => {
      let trainer = await Trainer.findOne({ userId: user._id });
      if (!trainer) {
        trainer = await Trainer.create({ userId: user._id });
      }
      return {
        _id: trainer._id,
        userId: user._id,
        label: `${user.firstName} ${user.lastName}`,
        email: user.email,
      };
    })
  );

  return { clients, trainers };
};

export const getPrograms = async ({ page, limit, search, status, clientId, trainerId }) => {
  const filter = {};

  if (status) filter.status = status;
  if (clientId) filter.clientId = clientId;
  if (trainerId) {
    filter.$or = [{ primaryTrainerId: trainerId }, { trainerIds: trainerId }];
  }

  if (search) {
    const regex = new RegExp(search, "i");
    const searchFilter = {
      $or: [{ programName: regex }, { programCode: regex }, { skillset: regex }],
    };

    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, searchFilter];
      delete filter.$or;
    } else {
      Object.assign(filter, searchFilter);
    }
  }

  const skip = (page - 1) * limit;

  const [programs, total] = await Promise.all([
    populateProgramQuery(
      Program.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)
    ),
    Program.countDocuments(filter),
  ]);

  return {
    programs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

export const getProgramById = async (id) => {
  const program = await populateProgramQuery(Program.findById(id));

  if (!program) {
    throw new ApiError(404, "Program not found");
  }

  return program;
};

export const createProgram = async (data, userId) => {
  const client = await Client.findById(data.clientId);
  if (!client) {
    throw new ApiError(400, "Client not found");
  }

  const primaryTrainerId = await ensureTrainerProfile(data.primaryTrainerId);
  const programCode = await generateProgramCode();
  const committedHours = Number(data.committedHours);

  const program = new Program({
    programCode,
    clientId: data.clientId,
    programName: data.programName.trim(),
    skillset: data.skillset.trim(),
    mode: data.mode,
    studentCount: Number(data.studentCount),
    startDate: new Date(data.startDate),
    endDate: new Date(data.endDate),
    committedHours,
    completedHours: 0,
    remainingHours: committedHours,
    status: data.status || "upcoming",
    remarks: data.remarks?.trim() || "",
    createdBy: userId,
    trainerIds: [],
  });

  syncTrainerIds(program, primaryTrainerId);
  await program.save();

  return populateProgramQuery(Program.findById(program._id));
};

export const updateProgram = async (id, data) => {
  const program = await Program.findById(id);

  if (!program) {
    throw new ApiError(404, "Program not found");
  }

  if (data.clientId !== undefined) {
    const client = await Client.findById(data.clientId);
    if (!client) throw new ApiError(400, "Client not found");
    program.clientId = data.clientId;
  }

  if (data.programName !== undefined) program.programName = data.programName.trim();
  if (data.skillset !== undefined) program.skillset = data.skillset.trim();
  if (data.mode !== undefined) program.mode = data.mode;
  if (data.studentCount !== undefined) program.studentCount = Number(data.studentCount);
  if (data.startDate !== undefined) program.startDate = new Date(data.startDate);
  if (data.endDate !== undefined) program.endDate = new Date(data.endDate);
  if (data.committedHours !== undefined) program.committedHours = Number(data.committedHours);
  if (data.status !== undefined) program.status = data.status;
  if (data.remarks !== undefined) program.remarks = data.remarks.trim();

  if (data.primaryTrainerId !== undefined) {
    const trainerId = data.primaryTrainerId
      ? await ensureTrainerProfile(data.primaryTrainerId)
      : null;
    syncTrainerIds(program, trainerId);
  }

  recalculateHours(program);
  await program.save();

  return populateProgramQuery(Program.findById(program._id));
};

export const assignTrainer = async (programId, trainerId) => {
  const program = await Program.findById(programId);

  if (!program) {
    throw new ApiError(404, "Program not found");
  }

  const resolvedTrainerId = await ensureTrainerProfile(trainerId);
  syncTrainerIds(program, resolvedTrainerId);
  await program.save();

  return populateProgramQuery(Program.findById(program._id));
};

export const getProgramSessions = async () => [];

export const getProgramRunbooks = async () => [];

export const getProgramReport = async (id) => {
  const program = await getProgramById(id);

  return {
    programId: program._id,
    programCode: program.programCode,
    programName: program.programName,
    committedHours: program.committedHours,
    completedHours: program.completedHours,
    remainingHours: program.remainingHours,
    progressPercent:
      program.committedHours > 0
        ? Math.round((program.completedHours / program.committedHours) * 100)
        : 0,
    status: program.status,
  };
};
