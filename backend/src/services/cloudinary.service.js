import { v2 as cloudinary } from "cloudinary";
import env from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

let configured = false;

const ensureConfigured = () => {
  if (configured) return;
  if (!env.cloudinaryUrl) {
    throw new ApiError(503, "Cloudinary is not configured");
  }
  if (!process.env.CLOUDINARY_URL) {
    process.env.CLOUDINARY_URL = env.cloudinaryUrl;
  }
  cloudinary.config({ secure: true });
  configured = true;
};

export const isCloudinaryEnabled = () => Boolean(env.cloudinaryUrl);

/**
 * Upload image buffer to Cloudinary folder.
 */
export const uploadImageBuffer = async (buffer, { folder, publicId } = {}) => {
  ensureConfigured();

  return new Promise((resolve, reject) => {
    const upload = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        ...(publicId ? { public_id: publicId, overwrite: true } : {}),
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    upload.end(buffer);
  });
};

export const deleteImageByPublicId = async (publicId) => {
  if (!publicId || !env.cloudinaryUrl) return;
  ensureConfigured();
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  } catch {
    // Non-fatal if asset already removed
  }
};
