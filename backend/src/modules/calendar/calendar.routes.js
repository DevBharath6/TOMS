import { Router } from "express";
import * as calendarController from "./calendar.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = Router();

const calendarReaders = ["super_admin", "operations", "trainer"];

router.use(authenticate);

router.get(
  "/events",
  authorize(...calendarReaders),
  calendarController.getEvents
);

export default router;
