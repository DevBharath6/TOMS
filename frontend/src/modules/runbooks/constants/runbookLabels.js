export const runbookStatuses = [
  "draft",
  "in_review",
  "approved",
  "archived",
  "outdated",
];

export const runbookStatusLabels = {
  draft: "Draft",
  in_review: "In review",
  approved: "Approved",
  archived: "Archived",
  outdated: "Outdated",
};

export const runbookStatusVariants = {
  draft: "secondary",
  in_review: "warning",
  approved: "success",
  archived: "outline",
  outdated: "outline",
};

export const trainingLevels = ["beginner", "intermediate", "advanced"];

export const trainingLevelLabels = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const runbookItemStatuses = [
  "planned",
  "in_progress",
  "completed",
  "skipped",
  "moved",
];

export const runbookItemStatusLabels = {
  planned: "Planned",
  in_progress: "In progress",
  completed: "Completed",
  skipped: "Skipped",
  moved: "Moved",
};

export const formatRunbookDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};
