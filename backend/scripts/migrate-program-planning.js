/**
 * Backfill program planning fields for documents created before the planning engine.
 * Run: npm run migrate:programs
 */
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { connectDB, disconnectDB } from "../src/config/db.js";
import Program from "../src/models/Program.model.js";
import {
  calculateProgramPlan,
  DEFAULT_WORKING_DAYS,
} from "../src/utils/programCalculator.js";
import {
  enrichProgramMetrics,
  LEGACY_STATUS_MAP,
  normalizeProgramStatus,
} from "../src/utils/programHealth.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, "../.env") });

const hasWorkingDay = (workingDays) =>
  workingDays && Object.values(workingDays).some((active) => active === true);

const migrateProgram = (program) => {
  let changed = false;

  if (!program.deliveryUnit) {
    program.deliveryUnit = "hours";
    changed = true;
  }

  if (program.commitmentValue == null || program.commitmentValue <= 0) {
    const fromLegacy = program.committedHours;
    if (fromLegacy != null && fromLegacy > 0) {
      program.commitmentValue = fromLegacy;
      changed = true;
    }
  }

  if (program.deliveryUnit !== "months") {
    if (program.dailyAllocation == null || program.dailyAllocation <= 0) {
      program.dailyAllocation = program.deliveryUnit === "days" ? 1 : 2;
      changed = true;
    }
  }

  if (!program.sessionFrequency) {
    program.sessionFrequency = "daily";
    changed = true;
  }

  if (!hasWorkingDay(program.workingDays)) {
    program.workingDays = { ...DEFAULT_WORKING_DAYS };
    changed = true;
  } else {
    program.workingDays = {
      ...DEFAULT_WORKING_DAYS,
      ...program.workingDays.toObject?.() ?? program.workingDays,
    };
  }

  const normalizedStatus = normalizeProgramStatus(program.status);
  if (program.status !== normalizedStatus) {
    program.status = normalizedStatus;
    changed = true;
  }

  if (program.completedValue == null) {
    program.completedValue = program.completedHours ?? 0;
    changed = true;
  }

  if (!Array.isArray(program.holidayDates)) {
    program.holidayDates = [];
    changed = true;
  }
  if (!Array.isArray(program.clientHolidayDates)) {
    program.clientHolidayDates = [];
    changed = true;
  }
  if (!Array.isArray(program.trainerLeaveDates)) {
    program.trainerLeaveDates = [];
    changed = true;
  }

  if (
    program.startDate &&
    program.commitmentValue > 0 &&
    (!program.estimatedCompletionDate || !program.estimatedWorkingDays)
  ) {
    try {
      const plan = calculateProgramPlan({
        deliveryUnit: program.deliveryUnit,
        commitmentValue: program.commitmentValue,
        dailyAllocation: program.dailyAllocation,
        startDate: program.startDate,
        sessionFrequency: program.sessionFrequency,
        workingDays: program.workingDays,
        holidayDates: program.holidayDates,
        clientHolidayDates: program.clientHolidayDates,
        trainerLeaveDates: program.trainerLeaveDates,
      });

      program.estimatedCompletionDate = plan.estimatedCompletionDate;
      program.estimatedWorkingDays = plan.estimatedWorkingDays;

      if (!program.endDate && plan.endDate) {
        program.endDate = plan.endDate;
      }

      changed = true;
    } catch {
      // Keep existing dates if calculator input is incomplete
    }
  }

  enrichProgramMetrics(program);

  return changed;
};

const migratePrograms = async () => {
  await connectDB();

  const programs = await Program.find({});
  let updated = 0;
  let skipped = 0;

  for (const program of programs) {
    const changed = migrateProgram(program);

    if (changed) {
      await program.save();
      updated += 1;
      console.log(`  Updated: ${program.programCode} (${program.programName})`);
    } else {
      skipped += 1;
    }
  }

  console.log("\nMigration complete.");
  console.log(`  Total:   ${programs.length}`);
  console.log(`  Updated: ${updated}`);
  console.log(`  Skipped: ${skipped} (already up to date)`);
  console.log("\nLegacy status mapping applied:");
  Object.entries(LEGACY_STATUS_MAP).forEach(([legacy, mapped]) => {
    console.log(`  ${legacy} → ${mapped}`);
  });
};

migratePrograms()
  .catch((error) => {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
    process.exit();
  });
