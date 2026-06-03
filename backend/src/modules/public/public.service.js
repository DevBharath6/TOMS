import Program from "../../models/Program.model.js";
import Session from "../../models/Session.model.js";
import { getOrganizationSettings } from "../settings/settings.service.js";
import { normalizeProgramStatus } from "../../utils/programStatus.js";

const PUBLIC_PROGRAM_STATUSES = ["active", "on_hold", "in_progress", "running", "planned"];

const publicProgramFields =
  "programCode programName skillset mode studentCount startDate endDate bannerUrl communityLinks status clientId";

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

export const getPublicPrograms = async () => {
  const programs = await Program.find({
    status: { $in: PUBLIC_PROGRAM_STATUSES },
  })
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
  const program = await Program.findOne({ programCode: code })
    .select(publicProgramFields)
    .populate("clientId", "clientName clientCode location")
    .populate({
      path: "primaryTrainerId",
      select: "employeeId profileImage",
      populate: { path: "userId", select: "firstName lastName" },
    })
    .lean();

  if (!program) return null;

  const status = normalizeProgramStatus(program.status);
  if (!PUBLIC_PROGRAM_STATUSES.includes(status) && status !== "completed") {
    return null;
  }

  const primary = program.primaryTrainerId;
  return {
    programCode: program.programCode,
    programName: program.programName,
    skillset: program.skillset,
    mode: program.mode,
    status,
    studentCount: program.studentCount,
    startDate: program.startDate,
    endDate: program.endDate,
    bannerUrl: program.bannerUrl || "",
    communityLinks: program.communityLinks || {},
    client: program.clientId
      ? {
          clientName: program.clientId.clientName,
          clientCode: program.clientId.clientCode,
          location: program.clientId.location,
        }
      : null,
    primaryTrainer: primary
      ? {
          name: primary.userId
            ? `${primary.userId.firstName} ${primary.userId.lastName}`.trim()
            : primary.employeeId,
          profileImage: primary.profileImage || "",
        }
      : null,
  };
};

export const getPublicProgramSessions = async (programCode) => {
  const program = await Program.findOne({
    programCode: String(programCode || "").trim().toUpperCase(),
  }).select("_id programCode status");

  if (!program) return null;

  const now = new Date();
  const sessions = await Session.find({
    programId: program._id,
    status: "scheduled",
    isArchived: { $ne: true },
    startAt: { $gte: now },
  })
    .select(
      "sessionCode sessionDate startTime endTime deliveryMode topicCovered meetingLink trainerId"
    )
    .populate({
      path: "trainerId",
      populate: { path: "userId", select: "firstName lastName" },
    })
    .sort({ startAt: 1 })
    .limit(50)
    .lean();

  return {
    programCode: program.programCode,
    sessions: sessions.map((s) => ({
      sessionCode: s.sessionCode,
      sessionDate: s.sessionDate,
      startTime: s.startTime,
      endTime: s.endTime,
      deliveryMode: s.deliveryMode,
      topicCovered: s.topicCovered || "",
      meetingLink: s.meetingLink || "",
      trainerName: s.trainerId?.userId
        ? `${s.trainerId.userId.firstName} ${s.trainerId.userId.lastName}`.trim()
        : "",
    })),
  };
};
