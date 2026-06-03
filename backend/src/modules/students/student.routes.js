import { Router } from "express";
import * as studentController from "./student.controller.js";
import {
  validateCreateStudent,
  validateImportStudents,
  validateListStudents,
  validateStudentId,
  validateUpdateStudent,
} from "./student.validation.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { uploadRunbookExcel } from "../../middlewares/upload.middleware.js";

const router = Router();
const studentReaders = ["super_admin", "operations", "sales"];
const studentWriters = ["super_admin", "operations"];

router.use(authenticate);

router.get("/", authorize(...studentReaders), validateListStudents, studentController.getStudents);
router.get("/:id", authorize(...studentReaders), validateStudentId, studentController.getStudentById);
router.post("/", authorize(...studentWriters), validateCreateStudent, studentController.createStudent);
router.put(
  "/:id",
  authorize(...studentWriters),
  validateStudentId,
  validateUpdateStudent,
  studentController.updateStudent
);

router.post(
  "/import/validate",
  authorize(...studentWriters),
  uploadRunbookExcel,
  studentController.validateImport
);
router.post(
  "/import",
  authorize(...studentWriters),
  validateImportStudents,
  studentController.importStudents
);

export default router;
