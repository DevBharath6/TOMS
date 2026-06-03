import mongoose from "mongoose";

/**
 * Normalize secondary trainer ids: valid ObjectIds, unique, excluding primary.
 */
export const normalizeSecondaryTrainerIds = (ids, primaryTrainerId) => {
  const primary = primaryTrainerId?.toString() || "";
  const seen = new Set();
  const result = [];

  const list = Array.isArray(ids) ? ids : [];
  for (const raw of list) {
    if (!raw || !mongoose.Types.ObjectId.isValid(raw)) continue;
    const id = raw.toString();
    if (id === primary || seen.has(id)) continue;
    seen.add(id);
    result.push(new mongoose.Types.ObjectId(id));
  }

  return result;
};

export const allSessionTrainerIds = ({ trainerId, secondaryTrainerIds = [] }) => {
  const ids = [];
  if (trainerId && mongoose.Types.ObjectId.isValid(trainerId)) {
    ids.push(trainerId.toString());
  }
  for (const sid of normalizeSecondaryTrainerIds(secondaryTrainerIds, trainerId)) {
    const s = sid.toString();
    if (!ids.includes(s)) ids.push(s);
  }
  return ids;
};

export const sessionIncludesTrainer = (session, trainerId) => {
  if (!trainerId || !session) return false;
  const tid = trainerId.toString();
  const primary = session.trainerId?._id?.toString() ?? session.trainerId?.toString();
  if (primary === tid) return true;
  const secondaries = session.secondaryTrainerIds || [];
  return secondaries.some((s) => {
    const sid = s?._id?.toString() ?? s?.toString();
    return sid === tid;
  });
};

export const syncProgramTrainerRoster = (program, primaryTrainerId, secondaryTrainerIds) => {
  const secondaries = normalizeSecondaryTrainerIds(secondaryTrainerIds, primaryTrainerId);
  program.secondaryTrainerIds = secondaries;

  const ids = new Set(secondaries.map((id) => id.toString()));
  if (primaryTrainerId) {
    ids.add(primaryTrainerId.toString());
    program.primaryTrainerId = primaryTrainerId;
  } else {
    program.primaryTrainerId = undefined;
  }

  program.trainerIds = Array.from(ids).map((id) => new mongoose.Types.ObjectId(id));
};
