import { z } from "zod";
import { roomStatuses, roomTypes } from "@/modules/rooms/constants/roomLabels";

const baseRoomFields = {
  roomName: z.string().trim().min(1, "Room name is required").max(150),
  roomType: z.enum(roomTypes, { required_error: "Room type is required" }),
  capacity: z.coerce.number().min(1, "Capacity must be at least 1"),
  location: z.string().trim().min(1, "Location is required").max(200),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
};

export const createRoomSchema = z.object({
  ...baseRoomFields,
  status: z.enum(roomStatuses).default("available"),
});

export const updateRoomSchema = z.object({
  ...baseRoomFields,
  status: z.enum(roomStatuses, { required_error: "Status is required" }),
});

export const createRoomDefaults = {
  roomName: "",
  roomType: "physical",
  capacity: 20,
  location: "",
  status: "available",
  description: "",
};

export const updateRoomDefaults = {
  ...createRoomDefaults,
};
