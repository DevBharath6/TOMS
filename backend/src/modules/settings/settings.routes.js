import { Router } from "express";
import * as settingsController from "./settings.controller.js";
import { validateUpdateSettings } from "./settings.validation.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { uploadAvatar } from "../../middlewares/upload.middleware.js";

const router = Router();

router.get("/branding", settingsController.getBranding);

router.use(authenticate);
router.use(authorize("super_admin"));

router.get("/", settingsController.getSettings);
router.put("/", validateUpdateSettings, settingsController.updateSettings);

router.post("/logo", uploadAvatar, settingsController.uploadLogo);
router.delete("/logo", settingsController.removeLogo);
router.post("/portal-banner", uploadAvatar, settingsController.uploadPortalBanner);
router.delete("/portal-banner", settingsController.removePortalBanner);

export default router;
