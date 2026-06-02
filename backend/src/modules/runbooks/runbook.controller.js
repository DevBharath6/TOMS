import * as runbookService from "./runbook.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const downloadTemplate = asyncHandler(async (_req, res) => {
  const buffer = runbookService.downloadTemplate();

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
  res.setHeader("Content-Disposition", 'attachment; filename="runbook-template.xlsx"');
  res.send(buffer);
});

export const validateImport = asyncHandler(async (req, res) => {
  if (!req.file?.buffer) {
    return res.status(400).json({
      success: false,
      message: "Excel file is required",
      errors: [],
    });
  }

  const result = runbookService.validateImportFile(req.file.buffer);

  res.status(200).json({
    success: true,
    message: "Import validation completed",
    data: result,
  });
});

export const getErrorReport = asyncHandler(async (req, res) => {
  const buffer = runbookService.getErrorReport(req.params.token);

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
  res.setHeader("Content-Disposition", 'attachment; filename="runbook-import-errors.xlsx"');
  res.send(buffer);
});

export const importRunbook = asyncHandler(async (req, res) => {
  const runbook = await runbookService.importRunbook({
    ...req.body,
    userId: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Runbook imported successfully",
    data: { runbook },
  });
});

export const getRunbooks = asyncHandler(async (req, res) => {
  const data = await runbookService.getRunbooks(req.query, req.user);

  res.status(200).json({
    success: true,
    message: "Runbooks retrieved successfully",
    data,
  });
});

export const getRunbookById = asyncHandler(async (req, res) => {
  const runbook = await runbookService.getRunbookById(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: "Runbook retrieved successfully",
    data: { runbook },
  });
});

export const getRunbookItems = asyncHandler(async (req, res) => {
  const data = await runbookService.getRunbookItems(req.params.id, req.query, req.user);

  res.status(200).json({
    success: true,
    message: "Runbook items retrieved successfully",
    data,
  });
});

export const updateRunbook = asyncHandler(async (req, res) => {
  const runbook = await runbookService.updateRunbookMetadata(
    req.params.id,
    req.body,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Runbook updated successfully",
    data: { runbook },
  });
});

export const addRunbookItem = asyncHandler(async (req, res) => {
  const item = await runbookService.addRunbookItem(req.params.id, req.body, req.user);

  res.status(201).json({
    success: true,
    message: "Runbook item added successfully",
    data: { item },
  });
});

export const updateRunbookItem = asyncHandler(async (req, res) => {
  const item = await runbookService.updateRunbookItem(
    req.params.id,
    req.params.itemId,
    req.body,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Runbook item updated successfully",
    data: { item },
  });
});

export const deleteRunbookItem = asyncHandler(async (req, res) => {
  await runbookService.deleteRunbookItem(req.params.id, req.params.itemId, req.user);

  res.status(200).json({
    success: true,
    message: "Runbook item deleted successfully",
    data: { deleted: true },
  });
});

export const reorderRunbookItems = asyncHandler(async (req, res) => {
  const data = await runbookService.reorderRunbookItems(
    req.params.id,
    req.body.orderedIds,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Runbook items reordered successfully",
    data,
  });
});

export const submitRunbook = asyncHandler(async (req, res) => {
  const runbook = await runbookService.submitRunbook(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: "Runbook submitted for review",
    data: { runbook },
  });
});

export const approveRunbook = asyncHandler(async (req, res) => {
  const runbook = await runbookService.approveRunbook(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: "Runbook approved successfully",
    data: { runbook },
  });
});

export const rejectRunbook = asyncHandler(async (req, res) => {
  const runbook = await runbookService.rejectRunbook(
    req.params.id,
    req.body.remarks,
    req.user
  );

  res.status(200).json({
    success: true,
    message: "Runbook rejected",
    data: { runbook },
  });
});

export const archiveRunbook = asyncHandler(async (req, res) => {
  const runbook = await runbookService.archiveRunbook(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: "Runbook archived",
    data: { runbook },
  });
});
