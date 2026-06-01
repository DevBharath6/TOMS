import { Router } from "express";
import * as authController from "./auth.controller.js";
import { validateLogin, validateChangePassword } from "./auth.validation.js";
import { authenticate } from "../../middlewares/auth.middleware.js";

const router = Router();

router.post("/login", validateLogin, authController.login);
router.get("/me", authenticate, authController.getMe);
router.post(
  "/change-password",
  authenticate,
  validateChangePassword,
  authController.changePassword
);

export default router;
