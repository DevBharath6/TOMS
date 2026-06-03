import Advertisement, {
  ADVERTISEMENT_STATUSES,
  resolveDisplayArea,
} from "../../models/Advertisement.model.js";
import { MEDIA_FOLDERS } from "../../constants/mediaFolders.js";
import {
  clearCloudinaryImage,
  replaceCloudinaryImage,
} from "../../services/mediaUpload.service.js";
import { logActivity } from "../../services/activityLog.service.js";
import { ApiError } from "../../utils/ApiError.js";

const computeEffectiveStatus = (doc) => {
  const now = new Date();
  if (doc.status === "expired") return "expired";
  if (doc.endDate && new Date(doc.endDate) < now) return "expired";
  if (doc.startDate && new Date(doc.startDate) > now && doc.status === "active") {
    return "draft";
  }
  return doc.status;
};

const formatAd = (doc) => {
  const o = doc.toObject ? doc.toObject() : doc;
  return { ...o, effectiveStatus: computeEffectiveStatus(o) };
};

export const getAdvertisements = async ({
  page = 1,
  limit = 20,
  search,
  status,
  advertisementType,
  displayArea,
}) => {
  const filter = {};
  if (status) filter.status = status;
  if (advertisementType) filter.advertisementType = advertisementType;
  if (displayArea) filter.displayArea = displayArea;
  if (search) {
    const regex = new RegExp(search, "i");
    filter.$or = [{ title: regex }, { subtitle: regex }, { description: regex }];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Advertisement.find(filter).sort({ displayOrder: 1, createdAt: -1 }).skip(skip).limit(limit),
    Advertisement.countDocuments(filter),
  ]);

  return {
    advertisements: items.map(formatAd),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
};

export const getAdvertisementById = async (id) => {
  const ad = await Advertisement.findById(id);
  if (!ad) throw new ApiError(404, "Advertisement not found");
  return formatAd(ad);
};

export const createAdvertisement = async (data, userId) => {
  const ad = await Advertisement.create({
    title: data.title.trim(),
    subtitle: data.subtitle?.trim() || "",
    description: data.description?.trim() || "",
    ctaLabel: data.ctaLabel?.trim() || "",
    ctaUrl: data.ctaUrl?.trim() || "",
    displayOrder: Number(data.displayOrder) || 0,
    startDate: data.startDate ? new Date(data.startDate) : undefined,
    endDate: data.endDate ? new Date(data.endDate) : undefined,
    status: data.status || "draft",
    advertisementType: data.advertisementType,
    displayArea: data.displayArea
      ? resolveDisplayArea(data.advertisementType, data.displayArea)
      : undefined,
    createdBy: userId,
    updatedBy: userId,
  });

  await logActivity({
    action: "create",
    entityType: "advertisement",
    entityId: ad._id,
    actorId: userId,
    metadata: { title: ad.title, type: ad.advertisementType },
  });

  return formatAd(ad);
};

export const updateAdvertisement = async (id, data, userId) => {
  const ad = await Advertisement.findById(id);
  if (!ad) throw new ApiError(404, "Advertisement not found");

  if (data.title !== undefined) ad.title = data.title.trim();
  if (data.subtitle !== undefined) ad.subtitle = data.subtitle.trim();
  if (data.description !== undefined) ad.description = data.description.trim();
  if (data.ctaLabel !== undefined) ad.ctaLabel = data.ctaLabel.trim();
  if (data.ctaUrl !== undefined) ad.ctaUrl = data.ctaUrl.trim();
  if (data.displayOrder !== undefined) ad.displayOrder = Number(data.displayOrder) || 0;
  if (data.startDate !== undefined) ad.startDate = data.startDate ? new Date(data.startDate) : null;
  if (data.endDate !== undefined) ad.endDate = data.endDate ? new Date(data.endDate) : null;
  if (data.status !== undefined) {
    if (!ADVERTISEMENT_STATUSES.includes(data.status)) {
      throw new ApiError(400, "Invalid status");
    }
    ad.status = data.status;
  }
  if (data.advertisementType !== undefined) ad.advertisementType = data.advertisementType;
  if (data.displayArea !== undefined) {
    ad.displayArea = resolveDisplayArea(ad.advertisementType, data.displayArea);
  }

  ad.updatedBy = userId;
  await ad.save();

  await logActivity({
    action: "update",
    entityType: "advertisement",
    entityId: ad._id,
    actorId: userId,
    metadata: { title: ad.title },
  });

  return formatAd(ad);
};

export const uploadAdvertisementImage = async (id, file, userId) => {
  const ad = await Advertisement.findById(id);
  if (!ad) throw new ApiError(404, "Advertisement not found");

  const { url, publicId } = await replaceCloudinaryImage(file, {
    folder: MEDIA_FOLDERS.ADVERTISEMENT,
    previousPublicId: ad.imagePublicId,
  });

  ad.imageUrl = url;
  ad.imagePublicId = publicId;
  ad.updatedBy = userId;
  await ad.save();

  return formatAd(ad);
};

export const removeAdvertisementImage = async (id, userId) => {
  const ad = await Advertisement.findById(id);
  if (!ad) throw new ApiError(404, "Advertisement not found");

  await clearCloudinaryImage(ad.imagePublicId);
  ad.imageUrl = "";
  ad.imagePublicId = "";
  ad.updatedBy = userId;
  await ad.save();

  return formatAd(ad);
};

export const deleteAdvertisement = async (id, userId) => {
  const ad = await Advertisement.findById(id);
  if (!ad) throw new ApiError(404, "Advertisement not found");

  if (ad.imagePublicId) await clearCloudinaryImage(ad.imagePublicId);
  await ad.deleteOne();

  await logActivity({
    action: "archive",
    entityType: "advertisement",
    entityId: id,
    actorId: userId,
    metadata: { title: ad.title },
  });
};

/** Active ads for student portal within date window */
export const getActiveAdvertisementsForPortal = async (displayArea) => {
  const now = new Date();
  const filter = {
    status: "active",
    $and: [
      { $or: [{ startDate: null }, { startDate: { $exists: false } }, { startDate: { $lte: now } }] },
      { $or: [{ endDate: null }, { endDate: { $exists: false } }, { endDate: { $gte: now } }] },
    ],
  };
  if (displayArea) filter.displayArea = displayArea;

  const ads = await Advertisement.find(filter)
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();

  return ads.map((a) => ({
    _id: a._id,
    title: a.title,
    subtitle: a.subtitle,
    description: a.description,
    imageUrl: a.imageUrl,
    ctaLabel: a.ctaLabel,
    ctaUrl: a.ctaUrl,
    displayOrder: a.displayOrder,
    advertisementType: a.advertisementType,
    displayArea: a.displayArea,
    startDate: a.startDate,
    endDate: a.endDate,
  }));
};
