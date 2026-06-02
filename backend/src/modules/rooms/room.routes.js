import { Router } from "express";
import * as roomController from "./room.controller.js";
import {
  validateCreateRoom,
  validateListRooms,
  validateRoomId,
  validateUpdateRoom,
} from "./room.validation.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = Router();

const roomReaders = ["super_admin", "operations"];
const roomWriters = ["super_admin", "operations"];

router.use(authenticate);

router.get(
  "/available",
  authorize(...roomReaders),
  roomController.getAvailableRooms
);

router.get(
  "/",
  authorize(...roomReaders),
  validateListRooms,
  roomController.getRooms
);

router.get(
  "/:id",
  authorize(...roomReaders),
  validateRoomId,
  roomController.getRoomById
);

router.post(
  "/",
  authorize(...roomWriters),
  validateCreateRoom,
  roomController.createRoom
);

router.put(
  "/:id",
  authorize(...roomWriters),
  validateRoomId,
  validateUpdateRoom,
  roomController.updateRoom
);

router.delete(
  "/:id",
  authorize("super_admin"),
  validateRoomId,
  roomController.deleteRoom
);

export default router;
