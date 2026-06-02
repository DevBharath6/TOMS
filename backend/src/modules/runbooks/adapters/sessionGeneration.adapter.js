/**
 * Future: generate session drafts from runbook items (Sprint 6+).
 * @param {import('mongoose').Document} runbookItem
 * @param {import('mongoose').Document} program
 */
export const toSessionDraft = (runbookItem, program) => ({
  programId: program._id,
  topicCovered: runbookItem.topic,
  durationHours: runbookItem.estimatedDurationHours,
  deliveryMode: program.mode,
  suggestedDate: runbookItem.plannedDate,
  status: "draft",
  runbookItemId: runbookItem._id,
});

export const canGenerateSessions = (runbook) => runbook?.status === "approved";
