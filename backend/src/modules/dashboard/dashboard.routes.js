import { Router } from "express";
import * as dashboardController from "./dashboard.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = Router();
const readers = ["super_admin", "operations", "trainer", "sales"];

router.use(authenticate);
router.use(authorize(...readers));

router.get("/summary", dashboardController.getSummary);
router.get("/today-sessions", dashboardController.getTodaySessions);
router.get("/upcoming-sessions", dashboardController.getUpcomingSessions);
router.get("/cancelled-sessions", dashboardController.getCancelledSessions);
router.get("/delayed-programs", dashboardController.getDelayedPrograms);

export default router;
