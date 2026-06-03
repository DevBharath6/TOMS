import * as advertisementService from "./advertisement.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const getAdvertisements = asyncHandler(async (req, res) => {
  const data = await advertisementService.getAdvertisements({
    page: req.query.page,
    limit: req.query.limit,
    search: req.query.search,
    status: req.query.status,
    advertisementType: req.query.advertisementType,
    displayArea: req.query.displayArea,
  });
  res.status(200).json({ success: true, message: "Advertisements retrieved", data });
});

export const getAdvertisementById = asyncHandler(async (req, res) => {
  const advertisement = await advertisementService.getAdvertisementById(req.params.id);
  res.status(200).json({ success: true, message: "Advertisement retrieved", data: { advertisement } });
});

export const createAdvertisement = asyncHandler(async (req, res) => {
  const advertisement = await advertisementService.createAdvertisement(req.body, req.user._id);
  res.status(201).json({ success: true, message: "Advertisement created", data: { advertisement } });
});

export const updateAdvertisement = asyncHandler(async (req, res) => {
  const advertisement = await advertisementService.updateAdvertisement(
    req.params.id,
    req.body,
    req.user._id
  );
  res.status(200).json({ success: true, message: "Advertisement updated", data: { advertisement } });
});

export const uploadAdvertisementImage = asyncHandler(async (req, res) => {
  const advertisement = await advertisementService.uploadAdvertisementImage(
    req.params.id,
    req.file,
    req.user._id
  );
  res.status(200).json({ success: true, message: "Image uploaded", data: { advertisement } });
});

export const removeAdvertisementImage = asyncHandler(async (req, res) => {
  const advertisement = await advertisementService.removeAdvertisementImage(
    req.params.id,
    req.user._id
  );
  res.status(200).json({ success: true, message: "Image removed", data: { advertisement } });
});

export const deleteAdvertisement = asyncHandler(async (req, res) => {
  await advertisementService.deleteAdvertisement(req.params.id, req.user._id);
  res.status(200).json({ success: true, message: "Advertisement deleted" });
});
