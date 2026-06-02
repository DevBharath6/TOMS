/**
 * Backfill Sprint 5 runbook fields for documents created before Topic UID / analytics.
 * Run: npm run migrate:runbooks
 *
 * - runbooks: programCode, assignedTrainerId, analytics
 * - runbook_items: topicUid (LEGACY.{runbookSuffix}.{rowNumber}), track from runbook when empty
 */
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { connectDB, disconnectDB } from "../src/config/db.js";
import Runbook from "../src/models/Runbook.model.js";
import RunbookItem from "../src/models/RunbookItem.model.js";
import Program from "../src/models/Program.model.js";
import { computeRunbookAnalytics } from "../src/utils/runbookAnalytics.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, "../.env") });

const runbookSuffix = (id) => String(id).slice(-6).toUpperCase();

const resolveAssignedTrainerId = (program, runbook) => {
  if (runbook.assignedTrainerId) return runbook.assignedTrainerId;
  if (program?.primaryTrainerId) return program.primaryTrainerId;
  if (program?.trainerIds?.length) return program.trainerIds[0];
  return null;
};

const migrateRunbook = async (runbook, programCache) => {
  let changed = false;
  const warnings = [];

  let program = programCache.get(String(runbook.programId));
  if (!program) {
    program = await Program.findById(runbook.programId)
      .select("programCode primaryTrainerId trainerIds")
      .lean();
    if (program) programCache.set(String(runbook.programId), program);
  }

  if (!runbook.programCode?.trim()) {
    runbook.programCode = (program?.programCode || "UNKNOWN").trim().toUpperCase();
    changed = true;
  }

  if (!runbook.assignedTrainerId) {
    const trainerId = resolveAssignedTrainerId(program, runbook);
    if (trainerId) {
      runbook.assignedTrainerId = trainerId;
      changed = true;
    } else {
      warnings.push(`runbook ${runbook._id}: no assignedTrainerId (set manually on program)`);
    }
  }

  const items = await RunbookItem.find({ runbookId: runbook._id }).sort({ sortOrder: 1 });
  const usedUids = new Set(
    items.filter((i) => i.topicUid).map((i) => String(i.topicUid).toUpperCase())
  );

  let itemsChanged = 0;
  const suffix = runbookSuffix(runbook._id);

  for (const item of items) {
    let itemDirty = false;

    if (!item.topicUid?.trim()) {
      let candidate = `LEGACY.${suffix}.${item.rowNumber || item.sortOrder + 1}`;
      let n = 1;
      while (usedUids.has(candidate)) {
        n += 1;
        candidate = `LEGACY.${suffix}.${item.rowNumber || item.sortOrder + 1}.${n}`;
      }
      item.topicUid = candidate;
      usedUids.add(candidate);
      itemDirty = true;
    }

    if (!item.track?.trim() && runbook.track?.trim()) {
      item.track = runbook.track.trim();
      itemDirty = true;
    }

    if (itemDirty) {
      await item.save();
      itemsChanged += 1;
    }
  }

  const freshItems = await RunbookItem.find({ runbookId: runbook._id })
    .select("status estimatedDurationHours")
    .lean();
  const analytics = computeRunbookAnalytics(freshItems);
  const prev = JSON.stringify(runbook.analytics || {});
  const next = JSON.stringify(analytics);

  if (prev !== next || runbook.itemCount !== freshItems.length) {
    runbook.analytics = analytics;
    runbook.itemCount = freshItems.length;
    changed = true;
  }

  if (changed) {
    await runbook.save();
  }

  return { changed, itemsChanged, warnings };
};

const migrateRunbooks = async () => {
  await connectDB();

  const runbooks = await Runbook.find({});
  const programCache = new Map();

  let runbooksUpdated = 0;
  let itemsUpdated = 0;
  const allWarnings = [];

  for (const runbook of runbooks) {
    const { changed, itemsChanged, warnings } = await migrateRunbook(runbook, programCache);
    if (changed) {
      runbooksUpdated += 1;
      console.log(`  Runbook ${runbook.version} (${runbook._id}): metadata/analytics updated`);
    }
    itemsUpdated += itemsChanged;
    allWarnings.push(...warnings);
  }

  console.log("\nMigration complete.");
  console.log(`  Runbooks scanned:  ${runbooks.length}`);
  console.log(`  Runbooks updated:  ${runbooksUpdated}`);
  console.log(`  Items updated:     ${itemsUpdated}`);

  if (allWarnings.length) {
    console.log("\nWarnings (manual follow-up):");
    allWarnings.forEach((w) => console.log(`  - ${w}`));
  }
};

migrateRunbooks()
  .catch((error) => {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
    process.exit();
  });
