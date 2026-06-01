import { z } from "zod";
import {
  programModes,
  deliveryUnits,
  sessionFrequencies,
  programStatuses,
  defaultWorkingDays,
} from "@/modules/programs/constants/programLabels";

const workingDaysSchema = z.object({
  monday: z.boolean(),
  tuesday: z.boolean(),
  wednesday: z.boolean(),
  thursday: z.boolean(),
  friday: z.boolean(),
  saturday: z.boolean(),
  sunday: z.boolean(),
});

const baseProgramFields = {
  programName: z.string().trim().min(1, "Program name is required").max(200),
  clientId: z.string().min(1, "Client is required"),
  skillset: z.string().trim().min(1, "Skillset is required").max(150),
  mode: z.enum(programModes, { required_error: "Mode is required" }),
  studentCount: z.coerce.number().min(1, "Student count must be at least 1"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  deliveryUnit: z.enum(deliveryUnits, { required_error: "Delivery unit is required" }),
  commitmentValue: z.coerce.number().min(0.01, "Commitment must be greater than zero"),
  dailyAllocation: z.coerce.number().min(0.01, "Daily allocation must be greater than zero"),
  sessionFrequency: z.enum(sessionFrequencies, {
    required_error: "Session frequency is required",
  }),
  workingDays: workingDaysSchema,
  primaryTrainerId: z.string().optional().or(z.literal("")),
  remarks: z.string().trim().max(1000).optional().or(z.literal("")),
};

const dateOrderRefine = (data, ctx) => {
  if (data.startDate && data.endDate && new Date(data.endDate) < new Date(data.startDate)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "End date must be on or after start date",
      path: ["endDate"],
    });
  }
};

export const createProgramSchema = z.object(baseProgramFields).superRefine(dateOrderRefine);

export const updateProgramSchema = z
  .object({
    ...baseProgramFields,
    status: z.enum(programStatuses, { required_error: "Status is required" }),
  })
  .superRefine(dateOrderRefine);

export const calculatePlanSchema = z.object({
  deliveryUnit: z.enum(deliveryUnits),
  commitmentValue: z.coerce.number().min(0.01),
  dailyAllocation: z.coerce.number().min(0.01),
  startDate: z.string().min(1),
  sessionFrequency: z.enum(sessionFrequencies),
  workingDays: workingDaysSchema,
  holidayDates: z.array(z.string()).optional(),
  clientHolidayDates: z.array(z.string()).optional(),
});

export const programDefaultValues = {
  programName: "",
  clientId: "",
  skillset: "",
  mode: "online",
  studentCount: 1,
  startDate: "",
  endDate: "",
  deliveryUnit: "hours",
  commitmentValue: 40,
  dailyAllocation: 2,
  sessionFrequency: "daily",
  workingDays: { ...defaultWorkingDays },
  primaryTrainerId: "",
  status: "planned",
  remarks: "",
};
