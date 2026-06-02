/**
 * Excel template column definitions (header label → field key).
 */
export const RUNBOOK_TEMPLATE_COLUMNS = [
  { header: "Day", key: "day", required: false },
  { header: "Track", key: "track", required: false },
  { header: "Module", key: "module", required: false },
  { header: "Section", key: "section", required: false },
  { header: "Topic UID", key: "topicUid", required: true },
  { header: "Topic", key: "topic", required: true },
  { header: "Detailed Sub-Topics", key: "detailedSubTopics", required: false },
  { header: "Learning Outcome", key: "learningOutcome", required: false },
  { header: "Tools/Software", key: "toolsSoftware", required: false },
  { header: "Estimated Duration (Hours)", key: "estimatedDurationHours", required: true },
  { header: "Session Type", key: "sessionType", required: false },
  { header: "Prerequisites", key: "prerequisites", required: false },
  { header: "Practice Task", key: "practiceTask", required: false },
  { header: "Assignment", key: "assignment", required: false },
  { header: "Project Activity", key: "projectActivity", required: false },
  { header: "Reference Material", key: "referenceMaterial", required: false },
  { header: "Assignee", key: "assignee", required: false },
  { header: "Priority", key: "priority", required: false },
  { header: "Depends On", key: "dependsOn", required: false },
  { header: "Planned Date", key: "plannedDate", required: false },
  { header: "Actual Date", key: "actualDate", required: false },
  { header: "Status", key: "status", required: false },
  { header: "Remarks", key: "remarks", required: false },
  { header: "Session Generated", key: "sessionGenerated", required: false },
];

export const TEMPLATE_HEADERS = RUNBOOK_TEMPLATE_COLUMNS.map((c) => c.header);

export const TOPIC_UID_PATTERN = /^[A-Z0-9]+(\.[A-Z0-9]+)+$/i;

export const normalizeHeader = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

export const headerToKeyMap = () => {
  const map = new Map();
  RUNBOOK_TEMPLATE_COLUMNS.forEach((col) => {
    map.set(normalizeHeader(col.header), col.key);
  });
  return map;
};
