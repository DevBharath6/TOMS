import mongoose from "mongoose";

export const STUDENT_STATUSES = ["active", "inactive", "completed"];

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
      index: true,
    },
    programId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Program",
      index: true,
    },
    fullName: { type: String, required: true, trim: true, maxlength: 200 },
    email: { type: String, trim: true, lowercase: true, maxlength: 200 },
    phone: { type: String, trim: true, default: "" },
    whatsappNumber: { type: String, trim: true, default: "" },
    batch: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: STUDENT_STATUSES,
      default: "active",
    },
    attendancePercentage: { type: Number, min: 0, max: 100 },
    certificateStatus: { type: String, trim: true, default: "" },
    placementStatus: { type: String, trim: true, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

studentSchema.index({ clientId: 1, status: 1 });
studentSchema.index({ programId: 1, status: 1 });
studentSchema.index({ email: 1 });
studentSchema.index({ fullName: 1 });

const Student = mongoose.model("Student", studentSchema);

export default Student;
