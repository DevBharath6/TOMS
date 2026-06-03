import { Router } from "express";
import * as publicController from "./public.controller.js";

const router = Router();

router.get("/branding", publicController.getBranding);
router.get("/programs", publicController.getPrograms);
router.get("/programs/:code", publicController.getProgramByCode);
router.get("/programs/:code/sessions", publicController.getProgramSessions);

export default router;
