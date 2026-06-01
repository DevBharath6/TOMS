import { Router } from "express";
import * as programController from "./program.controller.js";
import {
  validateAssignTrainer,
  validateCreateProgram,
  validateListPrograms,
  validateProgramId,
  validateUpdateProgram,
} from "./program.validation.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = Router();

const programReaders = ["super_admin", "operations"];
const programWriters = ["super_admin", "operations"];

router.use(authenticate);

router.get(
  "/options/form",
  authorize(...programReaders),
  programController.getFormOptions
);

router.get(
  "/",
  authorize(...programReaders),
  validateListPrograms,
  programController.getPrograms
);

router.get(
  "/:id",
  authorize(...programReaders),
  validateProgramId,
  programController.getProgramById
);

router.post(
  "/",
  authorize(...programWriters),
  validateCreateProgram,
  programController.createProgram
);

router.put(
  "/:id",
  authorize(...programWriters),
  validateProgramId,
  validateUpdateProgram,
  programController.updateProgram
);

router.post(
  "/:id/assign-trainer",
  authorize(...programWriters),
  validateProgramId,
  validateAssignTrainer,
  programController.assignTrainer
);

router.get(
  "/:id/sessions",
  authorize(...programReaders),
  validateProgramId,
  programController.getProgramSessions
);

router.get(
  "/:id/runbooks",
  authorize(...programReaders),
  validateProgramId,
  programController.getProgramRunbooks
);

router.get(
  "/:id/report",
  authorize(...programReaders),
  validateProgramId,
  programController.getProgramReport
);

export default router;
