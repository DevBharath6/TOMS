import * as roomService from "./room.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const getRooms = asyncHandler(async (req, res) => {
  const data = await roomService.getRooms({
    page: req.query.page,
    limit: req.query.limit,
    search: req.query.search,
    status: req.query.status,
    roomType: req.query.roomType,
  });

  res.status(200).json({
    success: true,
    message: "Rooms retrieved successfully",
    data,
  });
});

export const getAvailableRooms = asyncHandler(async (_req, res) => {
  const rooms = await roomService.getAvailableRooms();

  res.status(200).json({
    success: true,
    message: "Available rooms retrieved successfully",
    data: { rooms },
  });
});

export const getRoomById = asyncHandler(async (req, res) => {
  const room = await roomService.getRoomById(req.params.id);

  res.status(200).json({
    success: true,
    message: "Room retrieved successfully",
    data: { room },
  });
});

export const createRoom = asyncHandler(async (req, res) => {
  const room = await roomService.createRoom(req.body);

  res.status(201).json({
    success: true,
    message: "Room created successfully",
    data: { room },
  });
});

export const updateRoom = asyncHandler(async (req, res) => {
  const room = await roomService.updateRoom(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: "Room updated successfully",
    data: { room },
  });
});

export const deleteRoom = asyncHandler(async (req, res) => {
  await roomService.deleteRoom(req.params.id);

  res.status(200).json({
    success: true,
    message: "Room deleted successfully",
    data: {},
  });
});
