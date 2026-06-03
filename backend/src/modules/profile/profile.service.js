import User from "../../models/User.model.js";
import Trainer from "../../models/Trainer.model.js";
import { MEDIA_FOLDERS } from "../../constants/mediaFolders.js";
import { ApiError } from "../../utils/ApiError.js";
import { formatUser } from "../../utils/formatUser.js";
import {
  clearCloudinaryImage,
  replaceCloudinaryImage,
} from "../../services/mediaUpload.service.js";

const formatLinkedTrainer = (trainer) => {
  if (!trainer) return null;
  const doc = trainer.toObject ? trainer.toObject() : trainer;
  return {
    _id: doc._id,
    employeeId: doc.employeeId,
    trainerType: doc.trainerType,
    availabilityStatus: doc.availabilityStatus,
    profileImage: doc.profileImage,
  };
};

export const getProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");
  if (!user.isActive) throw new ApiError(403, "Your account has been deactivated");

  let linkedTrainer = null;
  if (user.role === "trainer") {
    const trainer = await Trainer.findOne({ userId: user._id });
    linkedTrainer = formatLinkedTrainer(trainer);
  }

  return {
    user: formatUser(user),
    linkedTrainer,
    loginHistory: [],
    loginHistoryAvailable: false,
  };
};

export const updateProfile = async (userId, data) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");
  if (!user.isActive) throw new ApiError(403, "Your account has been deactivated");

  if (data.firstName !== undefined) {
    const v = String(data.firstName).trim();
    if (!v) throw new ApiError(400, "First name is required");
    user.firstName = v;
  }
  if (data.lastName !== undefined) {
    const v = String(data.lastName).trim();
    if (!v) throw new ApiError(400, "Last name is required");
    user.lastName = v;
  }
  if (data.phone !== undefined) {
    user.phone = String(data.phone).trim();
  }

  await user.save();
  return getProfile(userId);
};

export const uploadProfileAvatar = async (userId, file) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  const { url, publicId } = await replaceCloudinaryImage(file, {
    folder: MEDIA_FOLDERS.USER_AVATAR,
    previousPublicId: user.avatarPublicId,
  });

  user.avatarUrl = url;
  user.avatarPublicId = publicId;
  await user.save();

  if (user.role === "trainer") {
    const trainer = await Trainer.findOne({ userId: user._id });
    if (trainer) {
      if (trainer.profileImagePublicId && trainer.profileImagePublicId !== publicId) {
        await clearCloudinaryImage(trainer.profileImagePublicId);
      }
      trainer.profileImage = url;
      trainer.profileImagePublicId = publicId;
      await trainer.save();
    }
  }

  return getProfile(userId);
};

export const removeProfileAvatar = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  const previousPublicId = user.avatarPublicId;
  const previousUrl = user.avatarUrl;

  await clearCloudinaryImage(previousPublicId);
  user.avatarUrl = "";
  user.avatarPublicId = "";
  await user.save();

  if (user.role === "trainer") {
    const trainer = await Trainer.findOne({ userId: user._id });
    if (
      trainer &&
      (trainer.profileImagePublicId === previousPublicId ||
        trainer.profileImage === previousUrl)
    ) {
      if (
        trainer.profileImagePublicId &&
        trainer.profileImagePublicId !== previousPublicId
      ) {
        await clearCloudinaryImage(trainer.profileImagePublicId);
      }
      trainer.profileImage = "";
      trainer.profileImagePublicId = "";
      await trainer.save();
    }
  }

  return getProfile(userId);
};
