import { Router } from "express";
import * as trainerController from "./trainer.controller.js";
import {
  validateTrainerId,
  validateListTrainers,
  validateCreateTrainer,
  validateUpdateTrainer,
} from "./trainer.validation.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = Router();

const trainerManagers = ["super_admin", "operations"];
const trainerReaders = ["super_admin", "operations", "trainer"];

router.use(authenticate);

router.get(
  "/",
  authorize(...trainerManagers),
  validateListTrainers,
  trainerController.getTrainers
);

router.post(
  "/",
  authorize(...trainerManagers),
  validateCreateTrainer,
  trainerController.createTrainer
);

router.get(
  "/:id/programs",
  authorize(...trainerReaders),
  validateTrainerId,
  trainerController.getTrainerPrograms
);

router.get(
  "/:id",
  authorize(...trainerReaders),
  validateTrainerId,
  trainerController.getTrainerById
);

router.put(
  "/:id",
  authorize(...trainerManagers),
  validateTrainerId,
  validateUpdateTrainer,
  trainerController.updateTrainer
);

export default router;
