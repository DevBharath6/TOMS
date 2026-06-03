import Program from "../../models/Program.model.js";
import Session from "../../models/Session.model.js";
import { getOrganizationSettings } from "../settings/settings.service.js";
import { getActiveAdvertisementsForPortal } from "../advertisements/advertisement.service.js";
import { normalizeProgramStatus } from "../../utils/programStatus.js";
import { formatTrainerName } from "../../utils/trainerDisplay.js";

const PUBLIC_PROGRAM_STATUSES = ["active", "on_hold", "in_progress", "running", "planned"];

const publicProgramFields =
  "programCode programName skillset mode studentCount startDate endDate bannerUrl communityLinks remarks status clientId deliveryUnit commitmentValue dailyAllocation";

const formatSessionForPortal = (s) => {
  const primary = s.trainerId;
  const primaryName = primary?.userId
    ? `${primary.userId.firstName} ${primary.userId.lastName}`.trim()
    : "";
  const secondaryNames = (s.secondaryTrainerIds || [])
    .map((t) =>
      t?.userId ? `${t.userId.firstName} ${t.userId.lastName || ""}`.trim() : ""
    )
    .filter(Boolean);

  return {
    sessionCode: s.sessionCode,
    sessionDate: s.sessionDate,
    startTime: s.startTime,
    endTime: s.endTime,
    deliveryMode: s.deliveryMode,
    topicCovered: s.topicCovered || "",
    meetingLink: s.meetingLink || "",
    trainerName: primaryName,
    trainers: [primaryName, ...secondaryNames].filter(Boolean),
  };
};

export const getPublicBranding = async () => {
  const settings = await getOrganizationSettings();
  return {
    organizationName: settings.organizationName,
    logoUrl: settings.logoUrl,
    portalBannerUrl: settings.portalBannerUrl,
    primaryThemeColor: settings.primaryThemeColor,
    timezone: settings.timezone,
  };
};

export const getPublicPrograms = async ({ search } = {}) => {
  const filter = { status: { $in: PUBLIC_PROGRAM_STATUSES } };
  if (search?.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [{ programName: regex }, { programCode: regex }, { skillset: regex }];
  }

  const programs = await Program.find(filter)
    .select(publicProgramFields)
    .populate("clientId", "clientName clientCode")
    .sort({ programName: 1 })
    .lean();

  return programs.map((p) => ({
    programCode: p.programCode,
    programName: p.programName,
    skillset: p.skillset,
    mode: p.mode,
    status: normalizeProgramStatus(p.status),
    clientName: p.clientId?.clientName,
    bannerUrl: p.bannerUrl || "",
    communityLinks: p.communityLinks || {},
  }));
};

export const getPublicProgramByCode = async (programCode) => {
  const code = String(programCode || "").trim().toUpperCase();
  if (!/^[A-Z0-9-]+$/.test(code)) return null;

  const program = await Program.findOne({ programCode: code })
    .select(publicProgramFields)
    .populate("clientId", "clientName clientCode location")
    .populate({
      path: "primaryTrainerId",
      select: "employeeId profileImage",
      populate: { path: "userId", select: "firstName lastName" },
    })
    .populate({
      path: "secondaryTrainerIds",
      select: "employeeId profileImage",
      populate: { path: "userId", select: "firstName lastName" },
    })
    .lean();

  if (!program) return null;

  const status = normalizeProgramStatus(program.status);
  if (!PUBLIC_PROGRAM_STATUSES.includes(status) && status !== "completed") {
    return null;
  }

  const trainers = [];
  if (program.primaryTrainerId) {
    trainers.push({
      name: formatTrainerName(program.primaryTrainerId),
      profileImage: program.primaryTrainerId.profileImage || "",
      role: "primary",
    });
  }
  for (const t of program.secondaryTrainerIds || []) {
    trainers.push({
      name: formatTrainerName(t),
      profileImage: t.profileImage || "",
      role: "secondary",
    });
  }

  return {
    programCode: program.programCode,
    programName: program.programName,
    skillset: program.skillset,
    mode: program.mode,
    status,
    description: program.remarks || "",
    studentCount: program.studentCount,
    startDate: program.startDate,
    endDate: program.endDate,
    deliveryUnit: program.deliveryUnit,
    commitmentValue: program.commitmentValue,
    dailyAllocation: program.dailyAllocation,
    bannerUrl: program.bannerUrl || "",
    communityLinks: program.communityLinks || {},
    client: program.clientId
      ? {
          clientName: program.clientId.clientName,
          clientCode: program.clientId.clientCode,
          location: program.clientId.location,
        }
      : null,
    trainers,
  };
};

export const getPublicProgramSessions = async (programCode) => {
  const code = String(programCode || "").trim().toUpperCase();
  const program = await Program.findOne({ programCode: code }).select("_id programCode status");
  if (!program) return null;

  const now = new Date();
  const sessions = await Session.find({
    programId: program._id,
    status: "scheduled",
    isArchived: { $ne: true },
    startAt: { $gte: now },
  })
    .select(
      "sessionCode sessionDate startTime endTime deliveryMode topicCovered meetingLink trainerId secondaryTrainerIds"
    )
    .populate({
      path: "trainerId",
      populate: { path: "userId", select: "firstName lastName" },
    })
    .populate({
      path: "secondaryTrainerIds",
      populate: { path: "userId", select: "firstName lastName" },
    })
    .sort({ startAt: 1 })
    .limit(100)
    .lean();

  return {
    programCode: program.programCode,
    sessions: sessions.map(formatSessionForPortal),
  };
};

export const getPublicAdvertisements = async (area) => {
  const hero = await getActiveAdvertisementsForPortal("homepage_hero");
  const announcements = await getActiveAdvertisementsForPortal("announcement_strip");
  const events = await getActiveAdvertisementsForPortal("events");
  const placements = await getActiveAdvertisementsForPortal("placement_highlights");

  if (area) {
    return { items: await getActiveAdvertisementsForPortal(area) };
  }

  return { hero, announcements, events, placements };
};

export const getPublicContact = async () => {
  const settings = await getOrganizationSettings();
  return {
    organizationName: settings.organizationName,
    timezone: settings.timezone,
  };
};
