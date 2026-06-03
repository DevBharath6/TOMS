import Program from "../../models/Program.model.js";
import Client from "../../models/Client.model.js";
import Trainer from "../../models/Trainer.model.js";
import User from "../../models/User.model.js";
import { MEDIA_FOLDERS } from "../../constants/mediaFolders.js";
import {
  clearCloudinaryImage,
  replaceCloudinaryImage,
} from "../../services/mediaUpload.service.js";
import { ApiError } from "../../utils/ApiError.js";
import { calculateProgramPlan } from "../../utils/programCalculator.js";
import { enrichProgramMetrics, normalizeProgramStatus } from "../../utils/programHealth.js";
import { LEGACY_PROGRAM_STATUS_MAP } from "../../utils/programStatus.js";
import {
  applyCommunityLinksToProgram,
  normalizeCommunityLinks,
} from "../../utils/communityLinks.js";
import { syncProgramTrainerRoster } from "../../utils/trainerIds.js";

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
    .populate({
      path: "secondaryTrainerIds",
      populate: { path: "userId", select: "firstName lastName email" },
    })
    .populate("createdBy", "firstName lastName email")
    .populate("activeRunbookId", "version status trainingLevel updatedAt itemCount");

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


const normalizeStatusFilter = (status) => {
  if (!status) return null;

  const legacyKeys = Object.entries(LEGACY_PROGRAM_STATUS_MAP)
    .filter(([, mapped]) => mapped === status)
    .map(([legacy]) => legacy);

  return { $in: [status, ...legacyKeys] };
};

const enrichProgramDocument = (program) => {
  if (!program) return program;

  const doc = program.toObject ? program.toObject() : { ...program };
  doc.status = normalizeProgramStatus(doc.status);
  return enrichProgramMetrics(doc);
};

const buildPlanningInput = (data) => ({
  deliveryUnit: data.deliveryUnit || "hours",
  commitmentValue: Number(data.commitmentValue ?? data.committedHours),
  dailyAllocation: Number(data.dailyAllocation) || 1,
  startDate: data.startDate,
  sessionFrequency: data.sessionFrequency || "daily",
  workingDays: data.workingDays,
  holidayDates: data.holidayDates || [],
  clientHolidayDates: data.clientHolidayDates || [],
  trainerLeaveDates: data.trainerLeaveDates || [],
});

const applyPlanningToProgram = (program, data) => {
  const planning = buildPlanningInput(data);
  const plan = calculateProgramPlan(planning);

  program.deliveryUnit = planning.deliveryUnit;
  program.commitmentValue = planning.commitmentValue;
  program.dailyAllocation = planning.dailyAllocation;
  program.sessionFrequency = planning.sessionFrequency;

  if (data.workingDays) {
    program.workingDays = { ...program.workingDays?.toObject?.(), ...data.workingDays };
  }

  if (data.holidayDates !== undefined) program.holidayDates = planning.holidayDates;
  if (data.clientHolidayDates !== undefined) {
    program.clientHolidayDates = planning.clientHolidayDates;
  }
  if (data.trainerLeaveDates !== undefined) {
    program.trainerLeaveDates = planning.trainerLeaveDates;
  }

  program.estimatedCompletionDate = plan.estimatedCompletionDate;
  program.estimatedWorkingDays = plan.estimatedWorkingDays;
  program.endDate = data.endDate ? new Date(data.endDate) : plan.endDate;

  if (!program.completedValue) {
    program.completedValue = program.completedHours || 0;
  }

  return program;
};

export const calculatePlanPreview = (data) => calculateProgramPlan(buildPlanningInput(data));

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

export const getMyPrograms = async ({ page, limit, search, status, trainerId }) => {
  if (!trainerId) {
    throw new ApiError(400, "Trainer profile is required");
  }
  return getPrograms({ page, limit, search, status, trainerId });
};

export const getPrograms = async ({
  page,
  limit,
  search,
  status,
  clientId,
  trainerId,
  includeArchived = false,
}) => {
  const filter = {};

  const statusFilter = normalizeStatusFilter(status);
  if (statusFilter) filter.status = statusFilter;

  if (!includeArchived) {
    const hideArchived = { status: { $nin: ["archived", "cancelled"] } };
    if (filter.status) {
      filter.$and = [{ status: filter.status }, hideArchived];
      delete filter.status;
    } else {
      Object.assign(filter, hideArchived);
    }
  }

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
    programs: programs.map(enrichProgramDocument),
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

  return enrichProgramDocument(program);
};

export const getProgramPlanner = async (id) => {
  const program = await getProgramById(id);

  const plan = calculateProgramPlan({
    deliveryUnit: program.deliveryUnit,
    commitmentValue: program.commitmentValue,
    dailyAllocation: program.dailyAllocation,
    startDate: program.startDate,
    sessionFrequency: program.sessionFrequency,
    workingDays: program.workingDays,
    holidayDates: program.holidayDates,
    clientHolidayDates: program.clientHolidayDates,
    trainerLeaveDates: program.trainerLeaveDates,
  });

  return {
    program,
    planner: {
      commitment: {
        value: program.commitmentValue,
        unit: program.deliveryUnit,
        label: formatCommitmentLabel(program.commitmentValue, program.deliveryUnit),
      },
      progress: {
        completedValue: program.completedValue,
        remainingValue: program.remainingValue,
        progressPercentage: program.progressPercentage,
      },
      schedule: {
        startDate: program.startDate,
        endDate: program.endDate,
        estimatedCompletionDate: program.estimatedCompletionDate,
        estimatedWorkingDays: program.estimatedWorkingDays,
        recalculatedEndDate: plan.endDate,
        recalculatedWorkingDays: plan.estimatedWorkingDays,
      },
      workingDays: program.workingDays,
      sessionFrequency: program.sessionFrequency,
      dailyAllocation: program.dailyAllocation,
      holidays: {
        holidayDates: program.holidayDates,
        clientHolidayDates: program.clientHolidayDates,
        trainerLeaveDates: program.trainerLeaveDates,
      },
      health: {
        programHealth: program.programHealth,
        expectedProgress: program.expectedProgress,
        actualProgress: program.progressPercentage,
      },
    },
  };
};

const formatCommitmentLabel = (value, unit) => {
  if (unit === "hours") return `${value} Hours`;
  if (unit === "days") return `${value} Days`;
  if (unit === "months") return `${value} Months`;
  return `${value}`;
};

export const createProgram = async (data, userId) => {
  const client = await Client.findById(data.clientId);
  if (!client) {
    throw new ApiError(400, "Client not found");
  }

  const primaryTrainerId = await ensureTrainerProfile(data.primaryTrainerId);
  const programCode = await generateProgramCode();
  const resolvedSecondaries = [];
  for (const rawId of data.secondaryTrainerIds || []) {
    const tid = await ensureTrainerProfile(rawId);
    if (tid) resolvedSecondaries.push(tid);
  }

  const program = new Program({
    programCode,
    clientId: data.clientId,
    programName: data.programName.trim(),
    skillset: data.skillset.trim(),
    mode: data.mode,
    studentCount: Number(data.studentCount),
    startDate: new Date(data.startDate),
    endDate: new Date(data.endDate),
    status: data.status || "draft",
    remarks: data.remarks?.trim() || "",
    communityLinks: normalizeCommunityLinks(data.communityLinks),
    createdBy: userId,
    trainerIds: [],
    completedValue: 0,
    completedHours: 0,
    holidayDates: [],
    clientHolidayDates: [],
    trainerLeaveDates: [],
  });

  applyPlanningToProgram(program, data);
  syncProgramTrainerRoster(program, primaryTrainerId, resolvedSecondaries);

  enrichProgramMetrics(program);
  await program.save();

  return populateProgramQuery(Program.findById(program._id)).then(enrichProgramDocument);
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
  if (data.status !== undefined) {
    const next = normalizeProgramStatus(data.status);
    if (next === "archived") {
      throw new ApiError(400, "Use archive action to archive a program");
    }
    program.status = data.status;
  }
  if (data.remarks !== undefined) program.remarks = data.remarks.trim();
  if (data.communityLinks !== undefined) {
    applyCommunityLinksToProgram(program, data.communityLinks);
  }

  const planningTouched =
    data.deliveryUnit !== undefined ||
    data.commitmentValue !== undefined ||
    data.committedHours !== undefined ||
    data.dailyAllocation !== undefined ||
    data.sessionFrequency !== undefined ||
    data.workingDays !== undefined ||
    data.holidayDates !== undefined ||
    data.clientHolidayDates !== undefined ||
    data.trainerLeaveDates !== undefined ||
    data.startDate !== undefined;

  if (planningTouched) {
    applyPlanningToProgram(program, {
      deliveryUnit: data.deliveryUnit ?? program.deliveryUnit,
      commitmentValue: data.commitmentValue ?? program.commitmentValue,
      dailyAllocation: data.dailyAllocation ?? program.dailyAllocation,
      startDate: data.startDate ?? program.startDate,
      sessionFrequency: data.sessionFrequency ?? program.sessionFrequency,
      workingDays: data.workingDays ?? program.workingDays,
      holidayDates: data.holidayDates ?? program.holidayDates,
      clientHolidayDates: data.clientHolidayDates ?? program.clientHolidayDates,
      trainerLeaveDates: data.trainerLeaveDates ?? program.trainerLeaveDates,
      endDate: data.endDate,
    });
  } else if (data.endDate !== undefined) {
    program.endDate = new Date(data.endDate);
  }

  const trainerRosterTouched =
    data.primaryTrainerId !== undefined || data.secondaryTrainerIds !== undefined;

  if (trainerRosterTouched) {
    const primaryId =
      data.primaryTrainerId !== undefined
        ? data.primaryTrainerId
          ? await ensureTrainerProfile(data.primaryTrainerId)
          : null
        : program.primaryTrainerId;

    let secondaries = program.secondaryTrainerIds || [];
    if (data.secondaryTrainerIds !== undefined) {
      secondaries = [];
      for (const rawId of data.secondaryTrainerIds) {
        const tid = await ensureTrainerProfile(rawId);
        if (tid) secondaries.push(tid);
      }
    }

    syncProgramTrainerRoster(program, primaryId, secondaries);
  }

  enrichProgramMetrics(program);
  await program.save();

  return populateProgramQuery(Program.findById(program._id)).then(enrichProgramDocument);
};

export const assignTrainer = async (programId, trainerId) => {
  const program = await Program.findById(programId);

  if (!program) {
    throw new ApiError(404, "Program not found");
  }

  const resolvedTrainerId = await ensureTrainerProfile(trainerId);
  syncProgramTrainerRoster(program, resolvedTrainerId, program.secondaryTrainerIds || []);
  await program.save();

  return populateProgramQuery(Program.findById(program._id)).then(enrichProgramDocument);
};

export const getProgramSessions = async (programId) => {
  const { getSessions } = await import("../sessions/session.service.js");
  const data = await getSessions({
    page: 1,
    limit: 500,
    programId,
  });
  return data.sessions;
};

export const getProgramRunbooks = async (programId, user) => {
  const { getProgramRunbooks: listRunbooks } = await import(
    "../runbooks/runbook.service.js"
  );
  return listRunbooks(programId, user);
};

export const getActiveProgramRunbook = async (programId, user) => {
  const { getActiveProgramRunbook: getActive } = await import(
    "../runbooks/runbook.service.js"
  );
  return getActive(programId, user);
};

export const getProgramReport = async (id) => {
  const program = await getProgramById(id);

  return {
    programId: program._id,
    programCode: program.programCode,
    programName: program.programName,
    deliveryUnit: program.deliveryUnit,
    commitmentValue: program.commitmentValue,
    completedValue: program.completedValue,
    remainingValue: program.remainingValue,
    progressPercent: program.progressPercentage,
    programHealth: program.programHealth,
    expectedProgress: program.expectedProgress,
    committedHours: program.committedHours,
    completedHours: program.completedHours,
    remainingHours: program.remainingHours,
    status: program.status,
    estimatedCompletionDate: program.estimatedCompletionDate,
  };
};

export const uploadProgramBanner = async (id, file) => {
  const program = await Program.findById(id);
  if (!program) {
    throw new ApiError(404, "Program not found");
  }

  const { url, publicId } = await replaceCloudinaryImage(file, {
    folder: MEDIA_FOLDERS.PROGRAM_BANNER,
    previousPublicId: program.bannerPublicId,
  });

  program.bannerUrl = url;
  program.bannerPublicId = publicId;
  await program.save();

  return getProgramById(id);
};

export const removeProgramBanner = async (id) => {
  const program = await Program.findById(id);
  if (!program) {
    throw new ApiError(404, "Program not found");
  }

  await clearCloudinaryImage(program.bannerPublicId);
  program.bannerUrl = "";
  program.bannerPublicId = "";
  await program.save();

  return getProgramById(id);
};
