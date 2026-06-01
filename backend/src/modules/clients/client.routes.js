import { Router } from "express";
import * as clientController from "./client.controller.js";
import {
  validateClientId,
  validateCreateClient,
  validateListClients,
  validateUpdateClient,
} from "./client.validation.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = Router();

const clientReaders = ["super_admin", "operations", "sales"];
const clientWriters = ["super_admin", "operations", "sales"];

router.use(authenticate);

router.get(
  "/",
  authorize(...clientReaders),
  validateListClients,
  clientController.getClients
);

router.get(
  "/:id",
  authorize(...clientReaders),
  validateClientId,
  clientController.getClientById
);

router.post(
  "/",
  authorize(...clientWriters),
  validateCreateClient,
  clientController.createClient
);

router.put(
  "/:id",
  authorize(...clientWriters),
  validateClientId,
  validateUpdateClient,
  clientController.updateClient
);

router.delete(
  "/:id",
  authorize("super_admin"),
  validateClientId,
  clientController.deleteClient
);

export default router;
