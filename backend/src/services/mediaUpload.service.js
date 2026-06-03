import { ApiError } from "../utils/ApiError.js";
import {
  deleteImageByPublicId,
  isCloudinaryEnabled,
  uploadImageBuffer,
} from "./cloudinary.service.js";

export const requireImageFile = (file) => {
  if (!isCloudinaryEnabled()) {
    throw new ApiError(503, "Image upload is not configured. Set CLOUDINARY_URL.");
  }
  if (!file?.buffer?.length) {
    throw new ApiError(400, "Image file is required");
  }
};

/**
 * Upload image and optionally remove prior Cloudinary asset.
 */
export const replaceCloudinaryImage = async (file, { folder, previousPublicId } = {}) => {
  requireImageFile(file);

  const result = await uploadImageBuffer(file.buffer, {
    folder,
    publicId: previousPublicId || undefined,
  });

  if (previousPublicId && previousPublicId !== result.public_id) {
    await deleteImageByPublicId(previousPublicId);
  }

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
};

export const clearCloudinaryImage = async (previousPublicId) => {
  if (previousPublicId) {
    await deleteImageByPublicId(previousPublicId);
  }
};
