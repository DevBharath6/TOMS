import mongoose from "mongoose";

const organizationSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: "default",
      unique: true,
      immutable: true,
    },
    organizationName: {
      type: String,
      trim: true,
      default: "Training Operations",
      maxlength: 200,
    },
    logoUrl: {
      type: String,
      trim: true,
      default: "",
    },
    logoPublicId: {
      type: String,
      trim: true,
      default: "",
    },
    portalBannerUrl: {
      type: String,
      trim: true,
      default: "",
    },
    portalBannerPublicId: {
      type: String,
      trim: true,
      default: "",
    },
    primaryThemeColor: {
      type: String,
      trim: true,
      default: "#2563eb",
    },
    timezone: {
      type: String,
      trim: true,
      default: "Asia/Kolkata",
    },
    defaultSessionDurationMinutes: {
      type: Number,
      min: 15,
      max: 480,
      default: 60,
    },
    calendarDefaultView: {
      type: String,
      enum: ["timeGridWeek", "timeGridDay", "dayGridMonth"],
      default: "timeGridWeek",
    },
    sessionReminderHours: {
      type: Number,
      min: 0,
      max: 72,
      default: 24,
    },
    passwordMinLength: {
      type: Number,
      min: 8,
      max: 32,
      default: 8,
    },
    sessionTimeoutMinutes: {
      type: Number,
      min: 15,
      max: 480,
      default: 480,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

const OrganizationSettings = mongoose.model(
  "OrganizationSettings",
  organizationSettingsSchema
);

export default OrganizationSettings;
