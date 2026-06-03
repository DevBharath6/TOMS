import * as trainerService from "./trainer.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const getTrainers = asyncHandler(async (req, res) => {
  const data = await trainerService.getTrainers({
    page: req.query.page,
    limit: req.query.limit,
    search: req.query.search,
    trainerType: req.query.trainerType,
    availabilityStatus: req.query.availabilityStatus,
  });

  res.status(200).json({
    success: true,
    message: "Trainers retrieved successfully",
    data,
  });
});

export const getTrainerById = asyncHandler(async (req, res) => {
  await trainerService.assertTrainerAccess(req.params.id, req.user);
  const trainer = await trainerService.getTrainerById(req.params.id);

  res.status(200).json({
    success: true,
    message: "Trainer retrieved successfully",
    data: { trainer },
  });
});

export const createTrainer = asyncHandler(async (req, res) => {
  const trainer = await trainerService.createTrainer(req.body);

  res.status(201).json({
    success: true,
    message: "Trainer created successfully",
    data: { trainer },
  });
});

export const updateTrainer = asyncHandler(async (req, res) => {
  await trainerService.assertTrainerAccess(req.params.id, req.user);
  const trainer = await trainerService.updateTrainer(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: "Trainer updated successfully",
    data: { trainer },
  });
});

export const getTrainerPrograms = asyncHandler(async (req, res) => {
  await trainerService.assertTrainerAccess(req.params.id, req.user);
  const programs = await trainerService.getTrainerPrograms(req.params.id);

  res.status(200).json({
    success: true,
    message: "Trainer programs retrieved successfully",
    data: { programs },
  });
});

export const getTrainerDeactivationPreview = asyncHandler(async (req, res) => {
  const preview = await trainerService.getTrainerDeactivationPreview(req.params.id);

  res.status(200).json({
    success: true,
    message: "Deactivation preview",
    data: preview,
  });
});

export const deactivateTrainer = asyncHandler(async (req, res) => {
  const trainer = await trainerService.deactivateTrainer(
    req.params.id,
    req.user._id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Trainer deactivated successfully",
    data: { trainer },
  });
});

export const reactivateTrainer = asyncHandler(async (req, res) => {
  const trainer = await trainerService.reactivateTrainer(
    req.params.id,
    req.user._id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: "Trainer reactivated successfully",
    data: { trainer },
  });
});

export const uploadTrainerPhoto = asyncHandler(async (req, res) => {
  const trainer = await trainerService.uploadTrainerPhoto(req.params.id, req.file);
  res.status(200).json({
    success: true,
    message: "Trainer photo uploaded",
    data: { trainer },
  });
});

export const removeTrainerPhoto = asyncHandler(async (req, res) => {
  const trainer = await trainerService.removeTrainerPhoto(req.params.id);
  res.status(200).json({
    success: true,
    message: "Trainer photo removed",
    data: { trainer },
  });
});
