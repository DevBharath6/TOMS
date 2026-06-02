import { Router } from "express";
import * as reportsController from "./reports.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = Router();

const reportReaders = ["super_admin", "operations", "trainer"];

router.use(authenticate);
router.use(authorize(...reportReaders));

router.get("/trainer-utilization", reportsController.getTrainerUtilization);
router.get("/program-health", reportsController.getProgramHealth);
router.get("/session-delivery", reportsController.getSessionDelivery);
router.get("/leave-statistics", reportsController.getLeaveStatistics);

router.get("/programs", reportsController.getProgramsReport);
router.get("/trainers", reportsController.getTrainersReport);
router.get("/rooms", reportsController.getRoomsReport);
router.get("/runbooks", reportsController.getRunbooksReport);

export default router;
