/**
 * Trainer model — required for program trainer assignment.
 * @see docs/DATABASE_SCHEMA_v1.md
 */
import mongoose from "mongoose";

const TRAINER_TYPES = ["full_time", "freelancer", "part_time"];
const AVAILABILITY_STATUSES = ["available", "occupied", "leave", "wfh", "inactive"];

const trainerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    employeeId: { type: String, trim: true },
    phone: { type: String, trim: true },
    alternatePhone: { type: String, trim: true },
    trainerType: {
      type: String,
      enum: TRAINER_TYPES,
      default: "full_time",
    },
    skills: [{ type: String, trim: true }],
    experience: { type: Number, min: 0 },
    availabilityStatus: {
      type: String,
      enum: AVAILABILITY_STATUSES,
      default: "available",
    },
    profileImage: { type: String },
    profileImagePublicId: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

trainerSchema.index({ availabilityStatus: 1 });
trainerSchema.index({ trainerType: 1 });
trainerSchema.index({ employeeId: 1 });

const Trainer = mongoose.model("Trainer", trainerSchema);

export default Trainer;
export { TRAINER_TYPES, AVAILABILITY_STATUSES };
