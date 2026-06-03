import { Router } from "express";
import * as advertisementController from "./advertisement.controller.js";
import {
  validateAdvertisementId,
  validateCreateAdvertisement,
  validateListAdvertisements,
  validateUpdateAdvertisement,
} from "./advertisement.validation.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { uploadAvatar } from "../../middlewares/upload.middleware.js";

const router = Router();
const adManagers = ["super_admin", "operations"];

router.use(authenticate);
router.use(authorize(...adManagers));

router.get("/", validateListAdvertisements, advertisementController.getAdvertisements);
router.post("/", validateCreateAdvertisement, advertisementController.createAdvertisement);
router.get("/:id", validateAdvertisementId, advertisementController.getAdvertisementById);
router.put(
  "/:id",
  validateAdvertisementId,
  validateUpdateAdvertisement,
  advertisementController.updateAdvertisement
);
router.post(
  "/:id/image",
  validateAdvertisementId,
  uploadAvatar,
  advertisementController.uploadAdvertisementImage
);
router.delete("/:id/image", validateAdvertisementId, advertisementController.removeAdvertisementImage);
router.delete("/:id", validateAdvertisementId, advertisementController.deleteAdvertisement);

export default router;
