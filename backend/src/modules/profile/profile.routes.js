import { Router } from "express";
import * as profileController from "./profile.controller.js";
import { validateUpdateProfile } from "./profile.validation.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { uploadAvatar } from "../../middlewares/upload.middleware.js";

const router = Router();

router.use(authenticate);

router.get("/", profileController.getProfile);
router.patch("/", validateUpdateProfile, profileController.updateProfile);
router.post("/avatar", uploadAvatar, profileController.uploadAvatar);
router.delete("/avatar", profileController.removeAvatar);

export default router;
