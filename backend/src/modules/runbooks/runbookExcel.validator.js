import {
  RUNBOOK_ITEM_PRIORITIES,
  RUNBOOK_ITEM_STATUSES,
} from "../../models/RunbookItem.model.js";
import { TOPIC_UID_PATTERN } from "./runbookTemplate.config.js";
import { istDateOnlyUtc } from "../../utils/sessionTime.js";

const normalizeStatus = (value) => {
  if (!value) return "planned";
  const key = String(value).trim().toLowerCase().replace(/\s+/g, "_");
  const aliases = {
    "in progress": "in_progress",
    in_progress: "in_progress",
    complete: "completed",
    done: "completed",
  };
  const resolved = aliases[key] || key;
  return RUNBOOK_ITEM_STATUSES.includes(resolved) ? resolved : null;
};

const normalizePriority = (value) => {
  if (!value || !String(value).trim()) return null;
  const key = String(value).trim().toLowerCase();
  return RUNBOOK_ITEM_PRIORITIES.includes(key) ? key : null;
};

const parseNumber = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  const num = Number(String(value).replace(/,/g, ""));
  return Number.isFinite(num) ? num : null;
};

const parseDateField = (value) => {
  if (!value) return { date: null, error: null };
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const key = value.toISOString().slice(0, 10);
    return { date: istDateOnlyUtc(key), error: null };
  }
  const str = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return { date: istDateOnlyUtc(str), error: null };
  }
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) {
    return { date: null, error: `Invalid date: ${str}` };
  }
  return { date: istDateOnlyUtc(parsed.toISOString().slice(0, 10)), error: null };
};

const parseSessionGenerated = (value) => {
  const v = String(value || "")
    .trim()
    .toLowerCase();
  if (!v || v === "no" || v === "false") return false;
  if (v === "yes" || v === "true") return true;
  return null;
};

const duplicateTopicKey = (row) =>
  `${row.day ?? ""}|${(row.module || "").toLowerCase()}|${(row.topic || "").toLowerCase()}`;

/**
 * @param {object[]} rows - parsed rows
 * @param {object} options - { existingTopicUids?: Set }
 */
export const validateRunbookRows = (rows, options = {}) => {
  const validRows = [];
  const invalidRows = [];
  const warnings = [];
  const seenTopicUids = new Map();
  const seenTopics = new Map();
  const uidSetInFile = new Set();

  rows.forEach((row) => {
    if (row.topicUid) {
      uidSetInFile.add(String(row.topicUid).trim().toUpperCase());
    }
  });

  rows.forEach((row) => {
    const errors = [];
    const rowWarnings = [];

    const topicUidRaw = String(row.topicUid || "").trim();
    const topicUid = topicUidRaw.toUpperCase();

    if (!topicUid) {
      errors.push("Topic UID is required");
    } else if (!TOPIC_UID_PATTERN.test(topicUid)) {
      errors.push("Topic UID format invalid (e.g. JV.1.1, SQL.2.1)");
    } else if (seenTopicUids.has(topicUid)) {
      errors.push(`Duplicate Topic UID (also on row ${seenTopicUids.get(topicUid)})`);
    } else if (options.existingTopicUids?.has(topicUid)) {
      errors.push(`Topic UID already exists in this runbook`);
    } else {
      seenTopicUids.set(topicUid, row.rowNumber);
    }

    if (!row.topic || !String(row.topic).trim()) {
      errors.push("Topic is required");
    }

    const duration = parseNumber(row.estimatedDurationHours);
    if (duration === null || duration <= 0) {
      errors.push("Estimated Duration (Hours) must be a positive number");
    } else if (duration > 24) {
      errors.push("Estimated Duration (Hours) cannot exceed 24");
    }

    if (row.day !== undefined && row.day !== "" && row.day !== null) {
      const dayNum = parseNumber(row.day);
      if (dayNum === null || dayNum < 0) {
        errors.push("Day must be a non-negative number");
      }
    }

    const status = normalizeStatus(row.status);
    if (row.status && String(row.status).trim() && !status) {
      errors.push(`Status must be one of: ${RUNBOOK_ITEM_STATUSES.join(", ")}`);
    }

    const priority = normalizePriority(row.priority);
    if (row.priority && String(row.priority).trim() && !priority) {
      errors.push("Priority must be High, Medium, or Low");
    }

    const planned = parseDateField(row.plannedDate);
    if (planned.error) errors.push(`Planned Date: ${planned.error}`);

    const actual = parseDateField(row.actualDate);
    if (actual.error) errors.push(`Actual Date: ${actual.error}`);

    const topicKey = duplicateTopicKey(row);
    if (row.topic && seenTopics.has(topicKey)) {
      errors.push(`Duplicate topic for day/module (also on row ${seenTopics.get(topicKey)})`);
    } else if (row.topic) {
      seenTopics.set(topicKey, row.rowNumber);
    }

    const dependsOn = row.dependsOn ? String(row.dependsOn).trim().toUpperCase() : "";
    if (dependsOn && !uidSetInFile.has(dependsOn)) {
      rowWarnings.push(`Depends On "${dependsOn}" not found in this file`);
    }

    const sessionGenerated = parseSessionGenerated(row.sessionGenerated);
    if (row.sessionGenerated && String(row.sessionGenerated).trim() && sessionGenerated === null) {
      errors.push('Session Generated must be Yes or No');
    }

    if (rowWarnings.length) {
      warnings.push({ rowNumber: row.rowNumber, messages: rowWarnings });
    }

    const normalized = {
      rowNumber: row.rowNumber,
      day: row.day !== "" && row.day != null ? Number(parseNumber(row.day)) : undefined,
      track: row.track ? String(row.track).trim() : "",
      module: row.module ? String(row.module).trim() : "",
      section: row.section ? String(row.section).trim() : "",
      topicUid,
      topic: String(row.topic || "").trim(),
      detailedSubTopics: row.detailedSubTopics ? String(row.detailedSubTopics).trim() : "",
      learningOutcome: row.learningOutcome ? String(row.learningOutcome).trim() : "",
      toolsSoftware: row.toolsSoftware ? String(row.toolsSoftware).trim() : "",
      estimatedDurationHours: duration,
      sessionType: row.sessionType ? String(row.sessionType).trim() : "",
      prerequisites: row.prerequisites ? String(row.prerequisites).trim() : "",
      practiceTask: row.practiceTask ? String(row.practiceTask).trim() : "",
      assignment: row.assignment ? String(row.assignment).trim() : "",
      projectActivity: row.projectActivity ? String(row.projectActivity).trim() : "",
      referenceMaterial: row.referenceMaterial ? String(row.referenceMaterial).trim() : "",
      assignee: row.assignee ? String(row.assignee).trim() : "",
      priority,
      dependsOn: row.dependsOn ? String(row.dependsOn).trim() : "",
      plannedDate: planned.date,
      actualDate: actual.date,
      status: status || "planned",
      remarks: row.remarks ? String(row.remarks).trim() : "",
      sessionGenerated: sessionGenerated ?? false,
      warnings: rowWarnings,
    };

    if (errors.length > 0) {
      invalidRows.push({
        rowNumber: row.rowNumber,
        raw: row,
        errors,
      });
    } else {
      validRows.push(normalized);
    }
  });

  return {
    totalRows: rows.length,
    validRows,
    invalidRows,
    warnings,
    summary: {
      totalRows: rows.length,
      validCount: validRows.length,
      invalidCount: invalidRows.length,
      warningCount: warnings.length,
    },
  };
};
