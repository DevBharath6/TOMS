import * as clientService from "./client.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const getClients = asyncHandler(async (req, res) => {
  const data = await clientService.getClients({
    page: req.query.page,
    limit: req.query.limit,
    search: req.query.search,
    status: req.query.status,
  });

  res.status(200).json({
    success: true,
    message: "Clients retrieved successfully",
    data,
  });
});

export const getClientById = asyncHandler(async (req, res) => {
  const client = await clientService.getClientById(req.params.id);

  res.status(200).json({
    success: true,
    message: "Client retrieved successfully",
    data: { client },
  });
});

export const createClient = asyncHandler(async (req, res) => {
  const client = await clientService.createClient(req.body, req.user._id);

  res.status(201).json({
    success: true,
    message: "Client created successfully",
    data: { client },
  });
});

export const updateClient = asyncHandler(async (req, res) => {
  const client = await clientService.updateClient(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: "Client updated successfully",
    data: { client },
  });
});

export const deleteClient = asyncHandler(async (req, res) => {
  await clientService.deleteClient(req.params.id);

  res.status(200).json({
    success: true,
    message: "Client deleted successfully",
    data: {},
  });
});
