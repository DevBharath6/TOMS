import Program from "../models/Program.model.js";

import Trainer from "../models/Trainer.model.js";

import Room from "../models/Room.model.js";

import { formatDateKey } from "./programCalculator.js";

import { utcToIstDateKey } from "./sessionTime.js";

import { normalizeProgramStatus, SCHEDULABLE_PROGRAM_STATUSES } from "./programStatus.js";

import {

  isTrainerOnHardBlockLeave,

  isTrainerOnWfhLeave,

} from "./trainerLeaveAvailability.js";



const ACTIVE_PROGRAM_STATUSES = SCHEDULABLE_PROGRAM_STATUSES;



const isDateOnLeave = (sessionDate, leaveDates = []) => {

  const key = utcToIstDateKey(sessionDate);

  if (!key) return false;



  return leaveDates.some((d) => {

    if (!d) return false;

    return formatDateKey(new Date(d)) === key;

  });

};



/**

 * Pre-create / pre-update availability checks.

 */

export const checkSessionAvailability = async ({

  programId,

  trainerId,

  roomId,

  deliveryMode,

  sessionDate,

}) => {

  const errors = [];

  const warnings = [];



  const program = await Program.findById(programId);

  if (!program) {

    errors.push("Program not found");

    return { allowed: false, errors, warnings };

  }



  const normalizedStatus = normalizeProgramStatus(program.status);

  if (!ACTIVE_PROGRAM_STATUSES.includes(normalizedStatus)) {

    errors.push(`Program is not active for scheduling (status: ${normalizedStatus})`);

  }



  const trainer = await Trainer.findById(trainerId);

  if (!trainer) {

    errors.push("Trainer not found");

  } else {

    if (trainer.availabilityStatus === "inactive") {

      errors.push("Trainer is inactive and cannot be scheduled");

    }

    if (trainer.availabilityStatus === "leave") {

      errors.push("Trainer is on leave");

    }



    if (isDateOnLeave(sessionDate, program.trainerLeaveDates)) {

      errors.push("Trainer has leave on this date for this program");

    }



    if (await isTrainerOnHardBlockLeave(trainerId, sessionDate)) {

      errors.push("Trainer has approved leave on this date");

    }



    if (await isTrainerOnWfhLeave(trainerId, sessionDate)) {

      warnings.push("Trainer is on approved WFH — confirm remote delivery is acceptable");

    }

  }



  const mode = deliveryMode || program.mode || "online";

  const requiresRoom = mode === "offline" || mode === "hybrid";



  if (requiresRoom && !roomId) {

    errors.push("A room is required for offline or hybrid sessions");

  }



  if (roomId) {

    const room = await Room.findById(roomId);

    if (!room) {

      errors.push("Room not found");

    } else if (room.status !== "available") {

      errors.push(`Room is not available (status: ${room.status})`);

    }

  }



  if (trainer?.availabilityStatus === "occupied") {

    warnings.push("Trainer is marked occupied — verify calendar before confirming");

  }



  if (trainer?.availabilityStatus === "wfh") {

    warnings.push("Trainer is marked WFH — verify delivery mode");

  }



  return {

    allowed: errors.length === 0,

    errors,

    warnings,

    program,

    trainer,

  };

};


