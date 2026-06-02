/** Mirrors backend runbookItemFields.js */

export const CURRICULUM_FIELD_KEYS = new Set([
  "module",
  "section",
  "topicUid",
  "topic",
  "detailedSubTopics",
  "learningOutcome",
  "toolsSoftware",
  "estimatedDurationHours",
  "sessionType",
  "prerequisites",
  "practiceTask",
  "assignment",
  "projectActivity",
  "referenceMaterial",
]);

export const DELIVERY_FIELD_KEYS = new Set([
  "status",
  "actualDate",
  "remarks",
  "sessionGenerated",
]);

export const getFieldCategory = (key) => {
  if (DELIVERY_FIELD_KEYS.has(key)) return "delivery";
  if (CURRICULUM_FIELD_KEYS.has(key)) return "curriculum";
  return "operational";
};

export const isFieldEditable = (key, { curriculumEditable, deliveryEditable }) => {
  const category = getFieldCategory(key);
  if (category === "delivery") return deliveryEditable || curriculumEditable;
  if (category === "curriculum") return curriculumEditable;
  return curriculumEditable;
};

export const DELIVERY_COLUMN_KEYS = [...DELIVERY_FIELD_KEYS];
export const CURRICULUM_COLUMN_KEYS = [...CURRICULUM_FIELD_KEYS];
