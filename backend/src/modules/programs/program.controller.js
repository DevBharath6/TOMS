import * as programService from "./program.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiError } from "../../utils/ApiError.js";
import Trainer from "../../models/Trainer.model.js";

const resolveTrainerScope = async (req) => {
  if (req.user.role !== "trainer") return null;
  const trainer = await Trainer.findOne({ userId: req.user._id });
  if (!trainer) {
    throw new ApiError(403, "Trainer profile not found");
  }
  return trainer._id;
};

export const getFormOptions = asyncHandler(async (_req, res) => {
  const data = await programService.getFormOptions();

  res.status(200).json({
    success: true,
    message: "Form options retrieved successfully",
    data,
  });
});

export const getMyPrograms = asyncHandler(async (req, res) => {
  const trainerId = await resolveTrainerScope(req);

  const data = await programService.getMyPrograms({
    page: req.query.page,
    limit: req.query.limit,
    search: req.query.search,
    status: req.query.status,
    trainerId,
  });

  res.status(200).json({
    success: true,
    message: "Assigned programs retrieved successfully",
    data,
  });
});

export const getPrograms = asyncHandler(async (req, res) => {
  const data = await programService.getPrograms({
    page: req.query.page,
    limit: req.query.limit,
    search: req.query.search,
    status: req.query.status,
    clientId: req.query.clientId,
    trainerId: req.query.trainerId,
  });

  res.status(200).json({
    success: true,
    message: "Programs retrieved successfully",
    data,
  });
});

export const getProgramById = asyncHandler(async (req, res) => {
  const program = await programService.getProgramById(req.params.id);

  res.status(200).json({
    success: true,
    message: "Program retrieved successfully",
    data: { program },
  });
});

export const getProgramPlanner = asyncHandler(async (req, res) => {
  const data = await programService.getProgramPlanner(req.params.id);

  res.status(200).json({
    success: true,
    message: "Program planner retrieved successfully",
    data,
  });
});

export const calculatePlan = asyncHandler(async (req, res) => {
  const plan = await programService.calculatePlanPreview(req.body);

  res.status(200).json({
    success: true,
    message: "Program plan calculated successfully",
    data: { plan },
  });
});

export const createProgram = asyncHandler(async (req, res) => {
  const program = await programService.createProgram(req.body, req.user._id);

  res.status(201).json({
    success: true,
    message: "Program created successfully",
    data: { program },
  });
});

export const updateProgram = asyncHandler(async (req, res) => {
  const program = await programService.updateProgram(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: "Program updated successfully",
    data: { program },
  });
});

export const assignTrainer = asyncHandler(async (req, res) => {
  const program = await programService.assignTrainer(req.params.id, req.body.trainerId);

  res.status(200).json({
    success: true,
    message: "Trainer assigned successfully",
    data: { program },
  });
});

export const getProgramSessions = asyncHandler(async (req, res) => {
  const sessions = await programService.getProgramSessions(req.params.id);

  res.status(200).json({
    success: true,
    message: "Program sessions retrieved successfully",
    data: { sessions },
  });
});

export const getProgramRunbooks = asyncHandler(async (req, res) => {
  const runbooks = await programService.getProgramRunbooks(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: "Program runbooks retrieved successfully",
    data: { runbooks },
  });
});

export const getActiveProgramRunbook = asyncHandler(async (req, res) => {
  const runbook = await programService.getActiveProgramRunbook(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: "Active runbook retrieved successfully",
    data: { runbook },
  });
});

export const getProgramReport = asyncHandler(async (req, res) => {
  const report = await programService.getProgramReport(req.params.id);

  res.status(200).json({
    success: true,
    message: "Program report retrieved successfully",
    data: { report },
  });
});
