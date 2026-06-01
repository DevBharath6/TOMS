import { Router } from "express";
import healthRoutes from "./health.routes.js";
import authRoutes from "../modules/auth/auth.routes.js";
import clientRoutes from "../modules/clients/client.routes.js";
import programRoutes from "../modules/programs/program.routes.js";
import trainerRoutes from "../modules/trainers/trainer.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/clients", clientRoutes);
router.use("/programs", programRoutes);
router.use("/trainers", trainerRoutes);

// Users module — Sprint 1 (admin user management)
// router.use("/users", usersRoutes);

export default router;
