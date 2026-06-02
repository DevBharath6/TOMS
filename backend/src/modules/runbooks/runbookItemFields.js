/**
 * Curriculum vs delivery field separation for runbook items.
 */

/** Locked once runbook is approved */
export const CURRICULUM_FIELDS = new Set([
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

/** Editable on approved runbooks (delivery tracking) */
export const DELIVERY_FIELDS = new Set([
  "status",
  "actualDate",
  "remarks",
  "sessionGenerated",
]);

/** Editable only in draft / in_review (scheduling metadata) */
export const OPERATIONAL_FIELDS = new Set([
  "day",
  "track",
  "assignee",
  "priority",
  "dependsOn",
  "plannedDate",
]);

export const ALL_ITEM_PATCH_KEYS = new Set([
  ...CURRICULUM_FIELDS,
  ...DELIVERY_FIELDS,
  ...OPERATIONAL_FIELDS,
]);

export const pickDeliveryPatch = (data) => {
  const patch = {};
  for (const key of DELIVERY_FIELDS) {
    if (data[key] !== undefined) patch[key] = data[key];
  }
  return patch;
};

export const pickFullItemPatch = (data) => {
  const patch = {};
  for (const key of ALL_ITEM_PATCH_KEYS) {
    if (data[key] !== undefined) patch[key] = data[key];
  }
  return patch;
};

export const assertNoForbiddenFields = (patch, forbiddenSet, message) => {
  const keys = Object.keys(patch);
  const bad = keys.filter((k) => forbiddenSet.has(k));
  if (bad.length) {
    throw new Error(`${message}: ${bad.join(", ")}`);
  }
};
