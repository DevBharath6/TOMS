import Program from "../../models/Program.model.js";
import RunbookItem from "../../models/RunbookItem.model.js";

const normalizeTopic = (value) => String(value || "").trim().toLowerCase();

/**
 * When a session is completed, update linked runbook item delivery fields
 * on the program's active approved runbook.
 */
export const syncRunbookItemsOnSessionCompleted = async (session) => {
  const program = await Program.findById(session.programId).select("activeRunbookId");
  const activeRunbookId = program?.activeRunbookId;

  if (!activeRunbookId) {
    return { updated: 0 };
  }

  let items = await RunbookItem.find({
    runbookId: activeRunbookId,
    linkedSessionId: session._id,
  });

  if (!items.length && session.topicCovered?.trim()) {
    const topicNorm = normalizeTopic(session.topicCovered);
    const candidates = await RunbookItem.find({ runbookId: activeRunbookId }).lean();

    const matched = candidates.filter(
      (item) => normalizeTopic(item.topic) === topicNorm
    );

    if (matched.length === 1) {
      await RunbookItem.updateOne(
        { _id: matched[0]._id },
        { $set: { linkedSessionId: session._id } }
      );
      items = await RunbookItem.find({ _id: matched[0]._id });
    }
  }

  if (!items.length) {
    return { updated: 0 };
  }

  const actualDate = session.sessionDate;

  await Promise.all(
    items.map((item) =>
      RunbookItem.updateOne(
        { _id: item._id },
        {
          $set: {
            status: "completed",
            actualDate,
            sessionGenerated: true,
            sessionGenerationStatus: "generated",
          },
        }
      )
    )
  );

  const { syncRunbookAnalytics } = await import("./runbook.service.js");
  await syncRunbookAnalytics(activeRunbookId);

  return { updated: items.length, runbookId: activeRunbookId };
};

/**
 * Link a runbook item when a session is created from the curriculum.
 */
export const linkRunbookItemToSession = async (runbookItemId, session) => {
  if (!runbookItemId || !session?._id) return;

  await RunbookItem.findOneAndUpdate(
    { _id: runbookItemId, programId: session.programId },
    {
      $set: {
        linkedSessionId: session._id,
        sessionGenerationStatus: "scheduled",
      },
    }
  );
};
