import { Router } from "express";
import * as sessionController from "./session.controller.js";
import {
  validateCancelSession,
  validateCheckAvailability,
  validateCompleteSession,
  validateCreateSession,
  validateListSessions,
  validateRescheduleSession,
  validateSessionId,
  validateSessionNotes,
  validateUpdateSession,
} from "./session.validation.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = Router();

const sessionReaders = ["super_admin", "operations", "trainer"];
const sessionWriters = ["super_admin", "operations"];

router.use(authenticate);

router.post(
  "/check-availability",
  authorize(...sessionReaders),
  validateCheckAvailability,
  sessionController.checkAvailability
);

router.get(
  "/",
  authorize(...sessionReaders),
  validateListSessions,
  sessionController.getSessions
);

router.get(
  "/:id",
  authorize(...sessionReaders),
  validateSessionId,
  sessionController.getSessionById
);

router.post(
  "/",
  authorize(...sessionWriters),
  validateCreateSession,
  sessionController.createSession
);

router.put(
  "/:id",
  authorize(...sessionWriters),
  validateSessionId,
  validateUpdateSession,
  sessionController.updateSession
);

router.patch(
  "/:id/notes",
  authorize(...sessionReaders),
  validateSessionId,
  validateSessionNotes,
  sessionController.updateSessionNotes
);

router.post(
  "/:id/complete",
  authorize(...sessionReaders),
  validateSessionId,
  validateCompleteSession,
  sessionController.completeSession
);

router.patch(
  "/:id/cancel",
  authorize(...sessionWriters),
  validateSessionId,
  validateCancelSession,
  sessionController.cancelSession
);

router.patch(
  "/:id/reschedule",
  authorize(...sessionWriters),
  validateSessionId,
  validateRescheduleSession,
  sessionController.rescheduleSession
);

export default router;
