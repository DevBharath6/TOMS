import * as publicService from "./public.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiError } from "../../utils/ApiError.js";

export const getBranding = asyncHandler(async (_req, res) => {
  const branding = await publicService.getPublicBranding();
  res.status(200).json({
    success: true,
    message: "Public branding retrieved",
    data: branding,
  });
});

export const getPrograms = asyncHandler(async (req, res) => {
  const programs = await publicService.getPublicPrograms({ search: req.query.search });
  res.status(200).json({
    success: true,
    message: "Public programs retrieved",
    data: { programs },
  });
});

export const getProgramByCode = asyncHandler(async (req, res) => {
  const program = await publicService.getPublicProgramByCode(req.params.code);
  if (!program) {
    throw new ApiError(404, "Program not found or not published");
  }
  res.status(200).json({
    success: true,
    message: "Public program retrieved",
    data: { program },
  });
});

export const getProgramSessions = asyncHandler(async (req, res) => {
  const data = await publicService.getPublicProgramSessions(req.params.code);
  if (!data) {
    throw new ApiError(404, "Program not found");
  }
  res.status(200).json({
    success: true,
    message: "Public sessions retrieved",
    data,
  });
});

export const getAdvertisements = asyncHandler(async (req, res) => {
  const data = await publicService.getPublicAdvertisements(req.query.area);
  res.status(200).json({ success: true, message: "Advertisements retrieved", data });
});

export const getContact = asyncHandler(async (_req, res) => {
  const contact = await publicService.getPublicContact();
  res.status(200).json({ success: true, message: "Contact info", data: contact });
});
