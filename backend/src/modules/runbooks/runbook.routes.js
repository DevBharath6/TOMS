import { Router } from "express";
import * as runbookController from "./runbook.controller.js";
import {
  validateAddRunbookItem,
  validateImportRunbook,
  validateListRunbooks,
  validateRejectRunbook,
  validateReorderRunbookItems,
  validateRunbookId,
  validateRunbookItemId,
  validateUpdateRunbook,
  validateUpdateRunbookItem,
} from "./runbook.validation.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { uploadRunbookExcel } from "../../middlewares/upload.middleware.js";

const router = Router();

const runbookReaders = ["super_admin", "operations", "trainer"];
const runbookImportWriters = ["super_admin", "operations"];
const runbookItemWriters = ["super_admin", "operations", "trainer"];
const runbookApprovers = ["super_admin", "operations"];

router.use(authenticate);

router.get(
  "/template",
  authorize(...runbookReaders),
  runbookController.downloadTemplate
);

router.post(
  "/import/validate",
  authorize(...runbookImportWriters),
  (req, res, next) => {
    uploadRunbookExcel(req, res, (err) => {
      if (err) return next(err);
      next();
    });
  },
  runbookController.validateImport
);

router.get(
  "/import/error-report/:token",
  authorize(...runbookImportWriters),
  runbookController.getErrorReport
);

router.post(
  "/import",
  authorize(...runbookImportWriters),
  validateImportRunbook,
  runbookController.importRunbook
);

router.get(
  "/",
  authorize(...runbookReaders),
  validateListRunbooks,
  runbookController.getRunbooks
);

router.get(
  "/:id",
  authorize(...runbookReaders),
  validateRunbookId,
  runbookController.getRunbookById
);

router.get(
  "/:id/items",
  authorize(...runbookReaders),
  validateRunbookId,
  runbookController.getRunbookItems
);

router.patch(
  "/:id",
  authorize(...runbookItemWriters),
  validateRunbookId,
  validateUpdateRunbook,
  runbookController.updateRunbook
);

router.post(
  "/:id/items",
  authorize(...runbookItemWriters),
  validateRunbookId,
  validateAddRunbookItem,
  runbookController.addRunbookItem
);

router.patch(
  "/:id/items/reorder",
  authorize(...runbookItemWriters),
  validateRunbookId,
  validateReorderRunbookItems,
  runbookController.reorderRunbookItems
);

router.patch(
  "/:id/items/:itemId",
  authorize(...runbookItemWriters),
  validateRunbookId,
  validateRunbookItemId,
  validateUpdateRunbookItem,
  runbookController.updateRunbookItem
);

router.delete(
  "/:id/items/:itemId",
  authorize(...runbookItemWriters),
  validateRunbookId,
  validateRunbookItemId,
  runbookController.deleteRunbookItem
);

router.post(
  "/:id/submit",
  authorize(...runbookItemWriters),
  validateRunbookId,
  runbookController.submitRunbook
);

router.post(
  "/:id/approve",
  authorize(...runbookApprovers),
  validateRunbookId,
  runbookController.approveRunbook
);

router.post(
  "/:id/reject",
  authorize(...runbookApprovers),
  validateRunbookId,
  validateRejectRunbook,
  runbookController.rejectRunbook
);

router.post(
  "/:id/archive",
  authorize(...runbookApprovers),
  validateRunbookId,
  runbookController.archiveRunbook
);

export default router;
