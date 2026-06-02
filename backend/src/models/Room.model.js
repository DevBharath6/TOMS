/**
 * Room model — physical and virtual training spaces.
 * @see docs/DATABASE_SCHEMA_v1.md
 */
import mongoose from "mongoose";

const ROOM_TYPES = ["physical", "virtual"];
const ROOM_STATUSES = ["available", "maintenance", "inactive"];

const roomSchema = new mongoose.Schema(
  {
    roomCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    roomName: {
      type: String,
      required: [true, "Room name is required"],
      trim: true,
      maxlength: [150, "Room name cannot exceed 150 characters"],
    },
    roomType: {
      type: String,
      enum: {
        values: ROOM_TYPES,
        message: `Room type must be one of: ${ROOM_TYPES.join(", ")}`,
      },
      required: [true, "Room type is required"],
    },
    capacity: {
      type: Number,
      required: [true, "Capacity is required"],
      min: [1, "Capacity must be at least 1"],
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
      maxlength: [200, "Location cannot exceed 200 characters"],
    },
    status: {
      type: String,
      enum: {
        values: ROOM_STATUSES,
        message: `Status must be one of: ${ROOM_STATUSES.join(", ")}`,
      },
      default: "available",
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
  },
  { timestamps: true }
);

roomSchema.index({ roomName: 1 });
roomSchema.index({ roomType: 1 });
roomSchema.index({ status: 1 });
roomSchema.index({ location: 1 });

const Room = mongoose.model("Room", roomSchema);

export default Room;
export { ROOM_TYPES, ROOM_STATUSES };
