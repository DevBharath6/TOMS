import mongoose from "mongoose";

export const ADVERTISEMENT_TYPES = [
  "hero_banner",
  "announcement",
  "placement_highlight",
  "event",
  "promotional_card",
];

export const ADVERTISEMENT_STATUSES = ["draft", "active", "expired"];

export const DISPLAY_AREAS = [
  "homepage_hero",
  "announcement_strip",
  "events",
  "placement_highlights",
];

const TYPE_TO_AREA = {
  hero_banner: "homepage_hero",
  announcement: "announcement_strip",
  event: "events",
  placement_highlight: "placement_highlights",
  promotional_card: "announcement_strip",
};

export const resolveDisplayArea = (type, explicit) =>
  explicit && DISPLAY_AREAS.includes(explicit) ? explicit : TYPE_TO_AREA[type] || "announcement_strip";

const advertisementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    subtitle: { type: String, trim: true, maxlength: 300, default: "" },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    imageUrl: { type: String, trim: true, default: "" },
    imagePublicId: { type: String, trim: true, default: "" },
    ctaLabel: { type: String, trim: true, maxlength: 80, default: "" },
    ctaUrl: { type: String, trim: true, maxlength: 500, default: "" },
    displayOrder: { type: Number, default: 0, min: 0 },
    startDate: { type: Date },
    endDate: { type: Date },
    status: {
      type: String,
      enum: ADVERTISEMENT_STATUSES,
      default: "draft",
    },
    advertisementType: {
      type: String,
      enum: ADVERTISEMENT_TYPES,
      required: true,
    },
    displayArea: {
      type: String,
      enum: DISPLAY_AREAS,
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

advertisementSchema.index({ status: 1, displayArea: 1, displayOrder: 1 });
advertisementSchema.index({ startDate: 1, endDate: 1 });
advertisementSchema.index({ advertisementType: 1, status: 1 });

advertisementSchema.pre("save", function setDisplayArea(next) {
  if (!this.displayArea) {
    this.displayArea = resolveDisplayArea(this.advertisementType);
  }
  next();
});

const Advertisement = mongoose.model("Advertisement", advertisementSchema);

export default Advertisement;
