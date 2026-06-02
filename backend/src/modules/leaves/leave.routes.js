import { Router } from "express";
import * as leaveController from "./leave.controller.js";
import {
  validateCreateLeave,
  validateLeaveId,
  validateListLeaves,
  validateRejectLeave,
} from "./leave.validation.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = Router();

const leaveReaders = ["super_admin", "operations", "trainer"];
const leaveCreators = ["super_admin", "operations", "trainer"];
const leaveApprovers = ["super_admin", "operations"];

router.use(authenticate);

router.get(
  "/stats",
  authorize(...leaveReaders),
  leaveController.getLeaveStats
);

router.get(
  "/",
  authorize(...leaveReaders),
  validateListLeaves,
  leaveController.getLeaveRequests
);

router.get(
  "/:id",
  authorize(...leaveReaders),
  validateLeaveId,
  leaveController.getLeaveRequestById
);

router.post(
  "/",
  authorize(...leaveCreators),
  validateCreateLeave,
  leaveController.createLeaveRequest
);

router.post(
  "/:id/approve",
  authorize(...leaveApprovers),
  validateLeaveId,
  leaveController.approveLeaveRequest
);

router.post(
  "/:id/reject",
  authorize(...leaveApprovers),
  validateLeaveId,
  validateRejectLeave,
  leaveController.rejectLeaveRequest
);

export default router;
