import * as studentService from "./student.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiError } from "../../utils/ApiError.js";

export const getStudents = asyncHandler(async (req, res) => {
  const data = await studentService.getStudents({
    page: req.query.page,
    limit: req.query.limit,
    search: req.query.search,
    status: req.query.status,
    clientId: req.query.clientId,
    programId: req.query.programId,
  });
  res.status(200).json({ success: true, message: "Students retrieved", data });
});

export const getStudentById = asyncHandler(async (req, res) => {
  const student = await studentService.getStudentById(req.params.id);
  res.status(200).json({ success: true, message: "Student retrieved", data: { student } });
});

export const createStudent = asyncHandler(async (req, res) => {
  const student = await studentService.createStudent(req.body, req.user._id);
  res.status(201).json({ success: true, message: "Student created", data: { student } });
});

export const updateStudent = asyncHandler(async (req, res) => {
  const student = await studentService.updateStudent(req.params.id, req.body, req.user._id);
  res.status(200).json({ success: true, message: "Student updated", data: { student } });
});

export const validateImport = asyncHandler(async (req, res) => {
  if (!req.file?.buffer?.length) {
    throw new ApiError(400, "Excel file is required");
  }
  const result = await studentService.validateStudentImport(req.file.buffer);
  res.status(200).json({ success: true, message: "Import validated", data: result });
});

export const importStudents = asyncHandler(async (req, res) => {
  const result = await studentService.importStudents(req.body.rows, req.user._id);
  res.status(201).json({ success: true, message: "Students imported", data: result });
});
