import { z } from "zod";

export const trainerTypes = ["full_time", "part_time", "freelancer"];
export const availabilityStatuses = ["available", "occupied", "leave", "wfh", "inactive"];

const skillsField = z
  .string()
  .trim()
  .max(500, "Skills list is too long")
  .optional()
  .or(z.literal(""));

const baseTrainerFields = {
  fullName: z.string().trim().min(1, "Full name is required").max(120),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please provide a valid email"),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  alternatePhone: z.string().trim().max(20).optional().or(z.literal("")),
  trainerType: z.enum(trainerTypes, { required_error: "Trainer type is required" }),
  skills: skillsField,
  experience: z
    .union([z.literal(""), z.coerce.number().min(0, "Experience cannot be negative")])
    .optional(),
  availabilityStatus: z.enum(availabilityStatuses, {
    required_error: "Availability status is required",
  }),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
};

export const createTrainerSchema = z.object(baseTrainerFields);

export const updateTrainerSchema = z.object(baseTrainerFields);

export const trainerDefaultValues = {
  fullName: "",
  email: "",
  phone: "",
  alternatePhone: "",
  trainerType: "full_time",
  skills: "",
  experience: "",
  availabilityStatus: "available",
  notes: "",
};

export const trainerTypeLabels = {
  full_time: "Full time",
  part_time: "Part time",
  freelancer: "Freelancer",
};

export const availabilityStatusLabels = {
  available: "Available",
  occupied: "Occupied",
  leave: "On leave",
  wfh: "Work from home",
  inactive: "Inactive",
};

export const parseSkillsToPayload = (skillsString) => {
  if (!skillsString?.trim()) return [];
  return skillsString
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
};

export const formatSkillsForInput = (skills) => {
  if (!skills?.length) return "";
  return skills.join(", ");
};
