import Trainer from "../../models/Trainer.model.js";
import { ApiError } from "../../utils/ApiError.js";

export const getTrainerIdForUser = async (userId) => {
  const trainer = await Trainer.findOne({ userId });
  return trainer?._id ?? null;
};

export const assertRunbookReadable = async (runbook, user) => {
  if (!user) throw new ApiError(401, "Unauthorized");
  if (user.role !== "trainer") return;

  const trainerId = await getTrainerIdForUser(user._id);
  if (!trainerId) {
    throw new ApiError(403, "Trainer profile not found");
  }

  const assigned = runbook.assignedTrainerId?._id ?? runbook.assignedTrainerId;
  if (assigned?.toString() !== trainerId.toString()) {
    throw new ApiError(403, "You do not have access to this runbook");
  }
};

export const assertRunbookEditable = async (runbook, user) => {
  await assertRunbookReadable(runbook, user);

  if (user.role === "trainer") {
    if (!["draft", "in_review"].includes(runbook.status)) {
      throw new ApiError(
        403,
        "Curriculum cannot be edited on approved runbooks. Update delivery fields or import a new version."
      );
    }
  } else if (!["super_admin", "operations"].includes(user.role)) {
    throw new ApiError(403, "Forbidden");
  } else if (!["draft", "in_review"].includes(runbook.status)) {
    throw new ApiError(400, "Only draft or in-review runbooks can be edited");
  }
};

/** Delivery tracking on approved active runbooks */
export const assertRunbookDeliveryUpdatable = async (runbook, user) => {
  await assertRunbookReadable(runbook, user);

  if (runbook.status !== "approved") {
    throw new ApiError(400, "Delivery tracking updates apply to approved runbooks only");
  }

  if (!["super_admin", "operations", "trainer"].includes(user.role)) {
    throw new ApiError(403, "Forbidden");
  }
};

export const isRunbookCurriculumEditable = (status) =>
  ["draft", "in_review"].includes(status);

export const isRunbookDeliveryEditable = (status) => status === "approved";

export const assertRunbookApprover = (user) => {
  if (!["super_admin", "operations"].includes(user?.role)) {
    throw new ApiError(403, "Only operations can approve or archive runbooks");
  }
};

export const buildRunbookListFilter = async (query, user) => {
  const filter = {};
  if (query.programId) filter.programId = query.programId;
  if (query.status) filter.status = query.status;

  if (user.role === "trainer") {
    const trainerId = await getTrainerIdForUser(user._id);
    if (!trainerId) {
      throw new ApiError(403, "Trainer profile not found");
    }
    filter.assignedTrainerId = trainerId;
  } else if (query.assignedTrainerId) {
    filter.assignedTrainerId = query.assignedTrainerId;
  }

  if (query.search) {
    const regex = new RegExp(query.search, "i");
    filter.$or = [
      { version: regex },
      { description: regex },
      { programCode: regex },
      { track: regex },
    ];
  }

  return filter;
};
