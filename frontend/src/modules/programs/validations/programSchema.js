import { z } from "zod";

export const programModes = ["online", "offline", "hybrid"];
export const programStatuses = ["upcoming", "running", "completed", "paused", "cancelled"];

const baseProgramFields = {
  programName: z.string().trim().min(1, "Program name is required").max(200),
  clientId: z.string().min(1, "Client is required"),
  skillset: z.string().trim().min(1, "Skillset is required").max(150),
  mode: z.enum(programModes, { required_error: "Mode is required" }),
  studentCount: z.coerce.number().min(1, "Student count must be at least 1"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  committedHours: z.coerce.number().min(1, "Committed hours must be at least 1"),
  primaryTrainerId: z.string().optional().or(z.literal("")),
  remarks: z.string().trim().max(1000).optional().or(z.literal("")),
};

export const createProgramSchema = z
  .object(baseProgramFields)
  .refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
    message: "End date must be on or after start date",
    path: ["endDate"],
  });

export const updateProgramSchema = z
  .object({
    ...baseProgramFields,
    status: z.enum(programStatuses, { required_error: "Status is required" }),
  })
  .refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
    message: "End date must be on or after start date",
    path: ["endDate"],
  });

export const programDefaultValues = {
  programName: "",
  clientId: "",
  skillset: "",
  mode: "online",
  studentCount: 1,
  startDate: "",
  endDate: "",
  committedHours: 40,
  primaryTrainerId: "",
  status: "upcoming",
  remarks: "",
};
