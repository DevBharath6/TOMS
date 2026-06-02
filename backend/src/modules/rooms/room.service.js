import Room from "../../models/Room.model.js";
import { ApiError } from "../../utils/ApiError.js";

const generateRoomCode = async () => {
  const count = await Room.countDocuments();
  return `ROM-${String(count + 1).padStart(5, "0")}`;
};

export const getRooms = async ({ page, limit, search, status, roomType }) => {
  const filter = {};

  if (status) filter.status = status;
  if (roomType) filter.roomType = roomType;

  if (search) {
    const regex = new RegExp(search, "i");
    filter.$or = [
      { roomName: regex },
      { roomCode: regex },
      { location: regex },
      { description: regex },
    ];
  }

  const skip = (page - 1) * limit;

  const [rooms, total] = await Promise.all([
    Room.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Room.countDocuments(filter),
  ]);

  return {
    rooms,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

export const getRoomById = async (id) => {
  const room = await Room.findById(id);

  if (!room) {
    throw new ApiError(404, "Room not found");
  }

  return room;
};

/**
 * Sprint 4 prep — session conflict checks will refine this list.
 */
export const getAvailableRooms = async () => {
  return Room.find({ status: "available" }).sort({ roomName: 1 });
};

export const createRoom = async (data) => {
  const roomCode = await generateRoomCode();

  const room = await Room.create({
    roomCode,
    roomName: data.roomName.trim(),
    roomType: data.roomType,
    capacity: Number(data.capacity),
    location: data.location.trim(),
    status: data.status || "available",
    description: data.description?.trim() || "",
  });

  return room;
};

export const updateRoom = async (id, data) => {
  const room = await Room.findById(id);

  if (!room) {
    throw new ApiError(404, "Room not found");
  }

  if (data.roomName !== undefined) room.roomName = data.roomName.trim();
  if (data.roomType !== undefined) room.roomType = data.roomType;
  if (data.capacity !== undefined) room.capacity = Number(data.capacity);
  if (data.location !== undefined) room.location = data.location.trim();
  if (data.status !== undefined) room.status = data.status;
  if (data.description !== undefined) room.description = data.description.trim();

  await room.save();
  return room;
};

export const deleteRoom = async (id) => {
  const room = await Room.findByIdAndDelete(id);

  if (!room) {
    throw new ApiError(404, "Room not found");
  }

  return room;
};
