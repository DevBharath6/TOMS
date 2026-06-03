import { Router } from "express";
import healthRoutes from "./health.routes.js";
import authRoutes from "../modules/auth/auth.routes.js";
import clientRoutes from "../modules/clients/client.routes.js";
import programRoutes from "../modules/programs/program.routes.js";
import trainerRoutes from "../modules/trainers/trainer.routes.js";
import roomRoutes from "../modules/rooms/room.routes.js";
import sessionRoutes from "../modules/sessions/session.routes.js";
import calendarRoutes from "../modules/calendar/calendar.routes.js";
import dashboardRoutes from "../modules/dashboard/dashboard.routes.js";
import runbookRoutes from "../modules/runbooks/runbook.routes.js";
import leaveRoutes from "../modules/leaves/leave.routes.js";
import reportsRoutes from "../modules/reports/reports.routes.js";
import settingsRoutes from "../modules/settings/settings.routes.js";
import usersRoutes from "../modules/users/users.routes.js";
import profileRoutes from "../modules/profile/profile.routes.js";
import publicRoutes from "../modules/public/public.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/public", publicRoutes);
router.use("/auth", authRoutes);
router.use("/clients", clientRoutes);
router.use("/programs", programRoutes);
router.use("/trainers", trainerRoutes);
router.use("/rooms", roomRoutes);
router.use("/sessions", sessionRoutes);
router.use("/calendar", calendarRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/runbooks", runbookRoutes);
router.use("/leave-requests", leaveRoutes);
router.use("/reports", reportsRoutes);
router.use("/settings", settingsRoutes);
router.use("/users", usersRoutes);
router.use("/profile", profileRoutes);

export default router;
