/**
 * Compute runbook-level analytics from items.
 */
export const computeRunbookAnalytics = (items = []) => {
  const totalTopics = items.length;
  let completedTopics = 0;
  let pendingTopics = 0;
  let skippedTopics = 0;
  let movedTopics = 0;
  let expectedTotalHours = 0;

  items.forEach((item) => {
    expectedTotalHours += Number(item.estimatedDurationHours) || 0;

    switch (item.status) {
      case "completed":
        completedTopics += 1;
        break;
      case "skipped":
        skippedTopics += 1;
        break;
      case "moved":
        movedTopics += 1;
        break;
      case "planned":
      case "in_progress":
      default:
        pendingTopics += 1;
        break;
    }
  });

  const coveragePercentage =
    totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 1000) / 10 : 0;

  return {
    totalTopics,
    completedTopics,
    pendingTopics,
    skippedTopics,
    movedTopics,
    coveragePercentage,
    expectedTotalHours: Math.round(expectedTotalHours * 100) / 100,
  };
};
