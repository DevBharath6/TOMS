/**
 * Client model.
 * @see docs/DATABASE_SCHEMA_v1.md
 */
import mongoose from "mongoose";

const CLIENT_STATUSES = ["active", "inactive"];

const clientSchema = new mongoose.Schema(
  {
    clientCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    clientName: {
      type: String,
      required: [true, "Client name is required"],
      trim: true,
      maxlength: [150, "Client name cannot exceed 150 characters"],
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
      maxlength: [150, "Location cannot exceed 150 characters"],
    },
    coordinatorName: {
      type: String,
      required: [true, "Coordinator name is required"],
      trim: true,
      maxlength: [100, "Coordinator name cannot exceed 100 characters"],
    },
    coordinatorEmail: {
      type: String,
      required: [true, "Coordinator email is required"],
      lowercase: true,
      trim: true,
      maxlength: [150, "Coordinator email cannot exceed 150 characters"],
    },
    coordinatorPhone: {
      type: String,
      required: [true, "Coordinator phone is required"],
      trim: true,
      maxlength: [20, "Coordinator phone cannot exceed 20 characters"],
    },
    status: {
      type: String,
      enum: {
        values: CLIENT_STATUSES,
        message: `Status must be one of: ${CLIENT_STATUSES.join(", ")}`,
      },
      default: "active",
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

clientSchema.index({ clientName: 1 });
clientSchema.index({ status: 1 });
clientSchema.index({ createdBy: 1 });

const Client = mongoose.model("Client", clientSchema);

export default Client;
export { CLIENT_STATUSES };
