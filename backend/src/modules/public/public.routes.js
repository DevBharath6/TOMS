import { Router } from "express";
import * as publicController from "./public.controller.js";
import { publicRateLimit } from "../../middlewares/publicRateLimit.middleware.js";

const router = Router();

router.use(publicRateLimit);

router.get("/branding", publicController.getBranding);
router.get("/programs", publicController.getPrograms);
router.get("/programs/:code/sessions", publicController.getProgramSessions);
router.get("/programs/:code", publicController.getProgramByCode);
router.get("/advertisements", publicController.getAdvertisements);
router.get("/contact", publicController.getContact);

export default router;
