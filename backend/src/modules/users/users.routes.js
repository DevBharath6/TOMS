import { Router } from "express";
import * as usersController from "./users.controller.js";
import {
  validateCreateUser,
  validateListUsers,
  validateUpdateUser,
  validateUserId,
  validateUserStatus,
} from "./users.validation.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = Router();

router.use(authenticate);
router.use(authorize("super_admin"));

router.get("/", validateListUsers, usersController.getUsers);
router.get("/:id", validateUserId, usersController.getUserById);
router.post("/", validateCreateUser, usersController.createUser);
router.put("/:id", validateUpdateUser, usersController.updateUser);
router.patch("/:id/status", validateUserStatus, usersController.setUserStatus);
router.post("/:id/reset-password", validateUserId, usersController.resetUserPassword);

export default router;
