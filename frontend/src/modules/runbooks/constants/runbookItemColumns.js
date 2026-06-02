/** Column registry for runbook items table & drawer */
export const RUNBOOK_ITEM_COLUMNS = [
  { key: "day", label: "Day", type: "number", defaultVisible: true, minWidth: 64 },
  { key: "track", label: "Track", type: "text", defaultVisible: true, minWidth: 100 },
  { key: "module", label: "Module", type: "text", defaultVisible: true, minWidth: 120 },
  { key: "section", label: "Section", type: "text", defaultVisible: false, minWidth: 120 },
  { key: "topicUid", label: "Topic UID", type: "text", defaultVisible: true, minWidth: 100, sticky: true },
  { key: "topic", label: "Topic", type: "text", defaultVisible: true, minWidth: 180 },
  {
    key: "detailedSubTopics",
    label: "Detailed Sub-Topics",
    type: "textarea",
    defaultVisible: false,
    minWidth: 200,
  },
  {
    key: "learningOutcome",
    label: "Learning Outcome",
    type: "textarea",
    defaultVisible: false,
    minWidth: 200,
  },
  { key: "toolsSoftware", label: "Tools/Software", type: "text", defaultVisible: false, minWidth: 140 },
  {
    key: "estimatedDurationHours",
    label: "Est. Duration (h)",
    type: "number",
    defaultVisible: true,
    minWidth: 100,
  },
  { key: "sessionType", label: "Session Type", type: "text", defaultVisible: false, minWidth: 110 },
  { key: "prerequisites", label: "Prerequisites", type: "textarea", defaultVisible: false, minWidth: 160 },
  { key: "practiceTask", label: "Practice Task", type: "textarea", defaultVisible: false, minWidth: 160 },
  { key: "assignment", label: "Assignment", type: "textarea", defaultVisible: false, minWidth: 140 },
  {
    key: "projectActivity",
    label: "Project Activity",
    type: "textarea",
    defaultVisible: false,
    minWidth: 160,
  },
  {
    key: "referenceMaterial",
    label: "Reference Material",
    type: "textarea",
    defaultVisible: false,
    minWidth: 160,
  },
  { key: "assignee", label: "Assignee", type: "text", defaultVisible: true, minWidth: 120 },
  {
    key: "priority",
    label: "Priority",
    type: "select",
    options: ["high", "medium", "low"],
    defaultVisible: true,
    minWidth: 100,
  },
  { key: "dependsOn", label: "Depends On", type: "text", defaultVisible: false, minWidth: 100 },
  { key: "plannedDate", label: "Planned Date", type: "date", defaultVisible: false, minWidth: 130 },
  { key: "actualDate", label: "Actual Date", type: "date", defaultVisible: false, minWidth: 130 },
  {
    key: "status",
    label: "Status",
    type: "select",
    options: ["planned", "in_progress", "completed", "skipped", "moved"],
    defaultVisible: true,
    minWidth: 120,
  },
  { key: "remarks", label: "Remarks", type: "textarea", defaultVisible: false, minWidth: 140 },
  {
    key: "sessionGenerated",
    label: "Session Generated",
    type: "boolean",
    defaultVisible: false,
    minWidth: 120,
  },
];

export const DEFAULT_VISIBLE_COLUMN_KEYS = RUNBOOK_ITEM_COLUMNS.filter((c) => c.defaultVisible).map(
  (c) => c.key
);

export const COLUMN_STORAGE_KEY = "toms.runbook.columns.default";

export const getColumnByKey = (key) => RUNBOOK_ITEM_COLUMNS.find((c) => c.key === key);
