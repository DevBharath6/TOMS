import crypto from "crypto";
import Runbook, { RUNBOOK_STATUSES, TRAINING_LEVELS } from "../../models/Runbook.model.js";
import RunbookItem, { RUNBOOK_ITEM_PRIORITIES } from "../../models/RunbookItem.model.js";
import Program from "../../models/Program.model.js";
import Trainer from "../../models/Trainer.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { computeRunbookAnalytics } from "../../utils/runbookAnalytics.js";
import { parseRunbookWorkbook } from "./runbookExcel.parser.js";
import { validateRunbookRows } from "./runbookExcel.validator.js";
import {
  buildErrorReportBuffer,
  buildRunbookTemplateBuffer,
} from "./runbookExcel.template.js";
import { RUNBOOK_TEMPLATE_COLUMNS, TOPIC_UID_PATTERN } from "./runbookTemplate.config.js";
import {
  assertRunbookApprover,
  assertRunbookDeliveryUpdatable,
  assertRunbookEditable,
  assertRunbookReadable,
  buildRunbookListFilter,
  getTrainerIdForUser,
} from "./runbookAccess.js";
import { DELIVERY_FIELDS, pickDeliveryPatch, pickFullItemPatch } from "./runbookItemFields.js";

const errorReportCache = new Map();
const ERROR_REPORT_TTL_MS = 30 * 60 * 1000;

const populateRunbook = (query) =>
  query
    .populate("programId", "programName programCode clientId")
    .populate({
      path: "assignedTrainerId",
      select: "employeeId userId",
      populate: { path: "userId", select: "firstName lastName email" },
    })
    .populate("ownerId", "firstName lastName email")
    .populate("createdBy", "firstName lastName email")
    .populate("updatedBy", "firstName lastName email")
    .populate("approvedBy", "firstName lastName email");

const getNextVersion = async (programId) => {
  const latest = await Runbook.findOne({ programId })
    .sort({ versionNumber: -1 })
    .select("versionNumber")
    .lean();

  const versionNumber = (latest?.versionNumber ?? 0) + 1;
  return { versionNumber, version: `v${versionNumber}` };
};

export const syncRunbookAnalytics = async (runbookId) => {
  const items = await RunbookItem.find({ runbookId }).select(
    "status estimatedDurationHours"
  ).lean();

  const analytics = computeRunbookAnalytics(items);

  await Runbook.findByIdAndUpdate(runbookId, {
    $set: {
      analytics,
      itemCount: items.length,
    },
  });

  return analytics;
};

const assertTrainerExists = async (trainerId) => {
  const trainer = await Trainer.findById(trainerId);
  if (!trainer) {
    throw new ApiError(400, "Assigned trainer not found");
  }
  return trainer;
};

export const downloadTemplate = () => buildRunbookTemplateBuffer();

export const validateImportFile = (buffer) => {
  const parsed = parseRunbookWorkbook(buffer);

  if (parsed.error) {
    throw new ApiError(400, parsed.error);
  }

  const result = validateRunbookRows(parsed.rows);
  let errorReportToken = null;

  if (result.invalidRows.length > 0) {
    errorReportToken = crypto.randomUUID();
    errorReportCache.set(errorReportToken, {
      buffer: buildErrorReportBuffer(result.invalidRows),
      expiresAt: Date.now() + ERROR_REPORT_TTL_MS,
    });
  }

  return {
    ...result.summary,
    totalRows: result.totalRows,
    validRows: result.validRows,
    invalidRows: result.invalidRows,
    warnings: result.warnings,
    preview: result.validRows.slice(0, 100),
    errorReportToken,
  };
};

export const getErrorReport = (token) => {
  const entry = errorReportCache.get(token);

  if (!entry || entry.expiresAt < Date.now()) {
    errorReportCache.delete(token);
    throw new ApiError(404, "Error report not found or expired");
  }

  return entry.buffer;
};

const buildItemDocs = (runbook, rows) =>
  rows.map((row, index) => ({
    runbookId: runbook._id,
    programId: runbook.programId,
    rowNumber: row.rowNumber,
    sortOrder: index,
    day: row.day,
    track: row.track || runbook.track || "",
    module: row.module,
    section: row.section,
    topicUid: row.topicUid,
    topic: row.topic,
    detailedSubTopics: row.detailedSubTopics,
    learningOutcome: row.learningOutcome,
    toolsSoftware: row.toolsSoftware,
    estimatedDurationHours: row.estimatedDurationHours,
    sessionType: row.sessionType,
    prerequisites: row.prerequisites,
    practiceTask: row.practiceTask,
    assignment: row.assignment,
    projectActivity: row.projectActivity,
    referenceMaterial: row.referenceMaterial,
    assignee: row.assignee,
    priority: row.priority || undefined,
    dependsOn: row.dependsOn,
    plannedDate: row.plannedDate,
    actualDate: row.actualDate,
    status: row.status,
    remarks: row.remarks,
    sessionGenerated: row.sessionGenerated ?? false,
  }));

export const importRunbook = async ({
  programId,
  trainingLevel,
  description,
  reviewDate,
  ownerId,
  assignedTrainerId,
  track,
  sourceFileName,
  rows,
  userId,
}) => {
  if (!TRAINING_LEVELS.includes(trainingLevel)) {
    throw new ApiError(400, "Invalid training level");
  }

  if (!assignedTrainerId) {
    throw new ApiError(400, "Assigned trainer is required");
  }

  const program = await Program.findById(programId);
  if (!program) {
    throw new ApiError(404, "Program not found");
  }

  await assertTrainerExists(assignedTrainerId);

  const validation = validateRunbookRows(rows);
  if (validation.validRows.length === 0) {
    throw new ApiError(400, "No valid rows to import", [
      "At least one valid row is required",
    ]);
  }

  const { version, versionNumber } = await getNextVersion(programId);
  const programCode = (program.programCode || "").trim().toUpperCase();
  const metadataTrack = track?.trim() || "";

  const runbook = await Runbook.create({
    programId,
    programCode,
    assignedTrainerId,
    track: metadataTrack,
    version,
    versionNumber,
    ownerId: ownerId || userId,
    trainingLevel,
    status: "draft",
    description: description?.trim() || "",
    reviewDate: reviewDate ? new Date(reviewDate) : undefined,
    sourceFileName: sourceFileName || "",
    itemCount: validation.validRows.length,
    validRowCount: validation.validRows.length,
    invalidRowCount: validation.invalidRows.length,
    createdBy: userId,
    updatedBy: userId,
  });

  await RunbookItem.insertMany(buildItemDocs(runbook, validation.validRows));
  await syncRunbookAnalytics(runbook._id);

  return getRunbookById(runbook._id);
};

export const getRunbooks = async (query, user) => {
  const filter = await buildRunbookListFilter(query, user);
  const page = query.page || 1;
  const limit = query.limit || 20;
  const skip = (page - 1) * limit;

  const [runbooks, total] = await Promise.all([
    populateRunbook(Runbook.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)),
    Runbook.countDocuments(filter),
  ]);

  return {
    runbooks,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
};

export const getRunbookById = async (id, user) => {
  const runbook = await populateRunbook(Runbook.findById(id));

  if (!runbook) {
    throw new ApiError(404, "Runbook not found");
  }

  if (user) {
    await assertRunbookReadable(runbook, user);
  }

  return runbook;
};

export const getRunbookItems = async (runbookId, query, user) => {
  const runbook = await Runbook.findById(runbookId);
  if (!runbook) {
    throw new ApiError(404, "Runbook not found");
  }
  if (user) {
    await assertRunbookReadable(runbook, user);
  }

  const page = query?.page || 1;
  const limit = query?.limit || 500;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    RunbookItem.find({ runbookId }).sort({ sortOrder: 1 }).skip(skip).limit(limit),
    RunbookItem.countDocuments({ runbookId }),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
};

export const getProgramRunbooks = async (programId, user) => {
  const filter = { programId };

  if (user?.role === "trainer") {
    const trainerId = await getTrainerIdForUser(user._id);
    if (!trainerId) {
      throw new ApiError(403, "Trainer profile not found");
    }
    filter.assignedTrainerId = trainerId;
  }

  const runbooks = await populateRunbook(
    Runbook.find(filter).sort({ versionNumber: -1 })
  );

  return runbooks;
};

export const getActiveProgramRunbook = async (programId, user) => {
  const program = await Program.findById(programId).select("activeRunbookId");

  if (!program?.activeRunbookId) {
    return null;
  }

  return getRunbookById(program.activeRunbookId, user);
};

export const updateRunbookMetadata = async (id, data, user) => {
  const runbook = await Runbook.findById(id);

  if (!runbook) {
    throw new ApiError(404, "Runbook not found");
  }

  await assertRunbookEditable(runbook, user);

  if (data.description !== undefined) runbook.description = data.description?.trim() || "";
  if (data.reviewDate !== undefined) {
    runbook.reviewDate = data.reviewDate ? new Date(data.reviewDate) : null;
  }
  if (data.ownerId) runbook.ownerId = data.ownerId;
  if (data.trainingLevel && TRAINING_LEVELS.includes(data.trainingLevel)) {
    runbook.trainingLevel = data.trainingLevel;
  }
  if (data.track !== undefined) runbook.track = data.track?.trim() || "";
  if (data.assignedTrainerId) {
    await assertTrainerExists(data.assignedTrainerId);
    runbook.assignedTrainerId = data.assignedTrainerId;
  }

  runbook.updatedBy = user._id;
  await runbook.save();

  return getRunbookById(id, user);
};

const normalizeTopicUid = (value) => String(value || "").trim().toUpperCase();

const assertUniqueTopicUid = async (runbookId, topicUid, excludeItemId) => {
  if (!TOPIC_UID_PATTERN.test(topicUid)) {
    throw new ApiError(400, "Topic UID format invalid (e.g. JV.1.1, SQL.2.1)");
  }

  const filter = { runbookId, topicUid };
  if (excludeItemId) {
    filter._id = { $ne: excludeItemId };
  }

  const existing = await RunbookItem.findOne(filter).select("_id");
  if (existing) {
    throw new ApiError(400, "Topic UID must be unique within this runbook version");
  }
};

export const addRunbookItem = async (runbookId, data, user) => {
  const runbook = await Runbook.findById(runbookId);
  if (!runbook) {
    throw new ApiError(404, "Runbook not found");
  }
  await assertRunbookEditable(runbook, user);

  const topicUid = normalizeTopicUid(data.topicUid);
  if (!topicUid) {
    throw new ApiError(400, "Topic UID is required");
  }
  await assertUniqueTopicUid(runbookId, topicUid);

  if (!data.topic?.trim()) {
    throw new ApiError(400, "Topic is required");
  }

  const duration = Number(data.estimatedDurationHours);
  if (!Number.isFinite(duration) || duration <= 0 || duration > 24) {
    throw new ApiError(400, "Estimated duration must be between 0 and 24 hours");
  }

  if (data.priority && !RUNBOOK_ITEM_PRIORITIES.includes(data.priority)) {
    throw new ApiError(400, "Invalid priority");
  }

  const maxSort = await RunbookItem.findOne({ runbookId })
    .sort({ sortOrder: -1 })
    .select("sortOrder rowNumber")
    .lean();

  const sortOrder = (maxSort?.sortOrder ?? -1) + 1;
  const rowNumber = (maxSort?.rowNumber ?? 0) + 1;

  const item = await RunbookItem.create({
    runbookId,
    programId: runbook.programId,
    rowNumber,
    sortOrder,
    day: data.day,
    track: data.track?.trim() || runbook.track || "",
    module: data.module,
    section: data.section,
    topicUid,
    topic: data.topic.trim(),
    detailedSubTopics: data.detailedSubTopics,
    learningOutcome: data.learningOutcome,
    toolsSoftware: data.toolsSoftware,
    estimatedDurationHours: duration,
    sessionType: data.sessionType,
    prerequisites: data.prerequisites,
    practiceTask: data.practiceTask,
    assignment: data.assignment,
    projectActivity: data.projectActivity,
    referenceMaterial: data.referenceMaterial,
    assignee: data.assignee,
    priority: data.priority || undefined,
    dependsOn: data.dependsOn,
    plannedDate: data.plannedDate,
    actualDate: data.actualDate,
    status: data.status || "planned",
    remarks: data.remarks,
    sessionGenerated: data.sessionGenerated ?? false,
  });

  runbook.updatedBy = user._id;
  await runbook.save();
  await syncRunbookAnalytics(runbookId);

  return item;
};

export const updateRunbookItem = async (runbookId, itemId, data, user) => {
  const runbook = await Runbook.findById(runbookId);

  if (!runbook) {
    throw new ApiError(404, "Runbook not found");
  }

  await assertRunbookReadable(runbook, user);

  const isCurriculumEdit = ["draft", "in_review"].includes(runbook.status);
  const isDeliveryEdit = runbook.status === "approved";

  if (!isCurriculumEdit && !isDeliveryEdit) {
    throw new ApiError(400, "This runbook version cannot be updated");
  }

  if (isCurriculumEdit) {
    await assertRunbookEditable(runbook, user);
  } else {
    await assertRunbookDeliveryUpdatable(runbook, user);
  }

  const item = await RunbookItem.findOne({ _id: itemId, runbookId });

  if (!item) {
    throw new ApiError(404, "Runbook item not found");
  }

  let patch = isDeliveryEdit ? pickDeliveryPatch(data) : pickFullItemPatch(data);

  if (isDeliveryEdit && Object.keys(patch).length === 0) {
    throw new ApiError(400, "Only delivery fields can be updated on approved runbooks", [
      `Allowed: ${[...DELIVERY_FIELDS].join(", ")}`,
    ]);
  }

  if (isCurriculumEdit && patch.topicUid !== undefined) {
    const topicUid = normalizeTopicUid(patch.topicUid);
    await assertUniqueTopicUid(runbookId, topicUid, itemId);
    patch.topicUid = topicUid;
  }

  if (patch.priority !== undefined && patch.priority !== null && patch.priority !== "") {
    if (!RUNBOOK_ITEM_PRIORITIES.includes(patch.priority)) {
      throw new ApiError(400, "Invalid priority");
    }
  }

  if (patch.status && !["planned", "in_progress", "completed", "skipped", "moved"].includes(patch.status)) {
    throw new ApiError(400, "Invalid item status");
  }

  Object.assign(item, patch);
  await item.save();

  runbook.updatedBy = user._id;
  await runbook.save();
  await syncRunbookAnalytics(runbookId);

  return item;
};

export const deleteRunbookItem = async (runbookId, itemId, user) => {
  const runbook = await Runbook.findById(runbookId);
  if (!runbook) {
    throw new ApiError(404, "Runbook not found");
  }
  await assertRunbookEditable(runbook, user);

  const item = await RunbookItem.findOneAndDelete({ _id: itemId, runbookId });
  if (!item) {
    throw new ApiError(404, "Runbook item not found");
  }

  runbook.updatedBy = user._id;
  await runbook.save();
  await syncRunbookAnalytics(runbookId);

  return { deleted: true };
};

export const reorderRunbookItems = async (runbookId, orderedIds, user) => {
  const runbook = await Runbook.findById(runbookId);
  if (!runbook) {
    throw new ApiError(404, "Runbook not found");
  }
  await assertRunbookEditable(runbook, user);

  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    throw new ApiError(400, "orderedIds array is required");
  }

  const items = await RunbookItem.find({ runbookId }).select("_id").lean();
  const itemIdSet = new Set(items.map((i) => i._id.toString()));

  if (orderedIds.length !== items.length) {
    throw new ApiError(400, "orderedIds must include every item exactly once");
  }

  const seen = new Set();
  for (const id of orderedIds) {
    const key = String(id);
    if (!itemIdSet.has(key) || seen.has(key)) {
      throw new ApiError(400, "Invalid or duplicate item id in orderedIds");
    }
    seen.add(key);
  }

  const bulk = orderedIds.map((id, index) => ({
    updateOne: {
      filter: { _id: id, runbookId },
      update: { $set: { sortOrder: index, rowNumber: index + 1 } },
    },
  }));

  await RunbookItem.bulkWrite(bulk);

  runbook.updatedBy = user._id;
  await runbook.save();

  return getRunbookItems(runbookId, { page: 1, limit: 1000 }, user);
};

export const submitRunbook = async (id, user) => {
  const runbook = await Runbook.findById(id);

  if (!runbook) {
    throw new ApiError(404, "Runbook not found");
  }

  await assertRunbookEditable(runbook, user);

  if (runbook.status !== "draft") {
    throw new ApiError(400, "Only draft runbooks can be submitted for review");
  }

  runbook.status = "in_review";
  runbook.submittedAt = new Date();
  runbook.updatedBy = user._id;
  await runbook.save();

  return getRunbookById(id, user);
};

const setProgramActiveRunbook = async (programId, runbook) => {
  await Program.findByIdAndUpdate(programId, {
    activeRunbookId: runbook._id,
    activeRunbookVersion: runbook.version,
    runbookLastUpdatedAt: runbook.updatedAt || new Date(),
  });
};

export const approveRunbook = async (id, user) => {
  assertRunbookApprover(user);

  const runbook = await Runbook.findById(id);

  if (!runbook) {
    throw new ApiError(404, "Runbook not found");
  }

  if (runbook.status !== "in_review") {
    throw new ApiError(400, "Only runbooks in review can be approved");
  }

  await Runbook.updateMany(
    { programId: runbook.programId, status: "approved" },
    { $set: { status: "outdated", updatedBy: user._id } }
  );

  runbook.status = "approved";
  runbook.approvedBy = user._id;
  runbook.approvedAt = new Date();
  runbook.updatedBy = user._id;
  await runbook.save();

  await syncRunbookAnalytics(id);
  await setProgramActiveRunbook(runbook.programId, runbook);

  return getRunbookById(id, user);
};

export const rejectRunbook = async (id, remarks, user) => {
  assertRunbookApprover(user);

  const runbook = await Runbook.findById(id);

  if (!runbook) {
    throw new ApiError(404, "Runbook not found");
  }

  if (runbook.status !== "in_review") {
    throw new ApiError(400, "Only runbooks in review can be rejected");
  }

  runbook.status = "draft";
  runbook.rejectionRemarks = remarks?.trim() || "";
  runbook.updatedBy = user._id;
  await runbook.save();

  return getRunbookById(id, user);
};

export const archiveRunbook = async (id, user) => {
  assertRunbookApprover(user);

  const runbook = await Runbook.findById(id);

  if (!runbook) {
    throw new ApiError(404, "Runbook not found");
  }

  if (!["approved", "outdated"].includes(runbook.status)) {
    throw new ApiError(400, "Only approved or outdated runbooks can be archived");
  }

  const program = await Program.findById(runbook.programId);

  runbook.status = "archived";
  runbook.updatedBy = user._id;
  await runbook.save();

  if (program?.activeRunbookId?.toString() === id.toString()) {
    program.activeRunbookId = undefined;
    program.activeRunbookVersion = undefined;
    await program.save();
  }

  return getRunbookById(id, user);
};

export { RUNBOOK_STATUSES, TRAINING_LEVELS, RUNBOOK_TEMPLATE_COLUMNS };
