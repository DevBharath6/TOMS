import { z } from "zod";
import {
  programModes,
  deliveryUnits,
  sessionFrequencies,
  programStatuses,
  defaultWorkingDays,
  defaultCommunityLinks,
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

const optionalNumberField = z.preprocess(
  (value) => (value === "" || value === null || value === undefined ? undefined : value),
  z.coerce.number().optional()
);

const planningRefine = (data, ctx) => {
  if (data.deliveryUnit === "hours" || data.deliveryUnit === "days") {
    const allocation = Number(data.dailyAllocation);
    if (Number.isNaN(allocation) || allocation <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          data.deliveryUnit === "hours"
            ? "Hours per working day is required"
            : "Training days per working day is required",
        path: ["dailyAllocation"],
      });
    }
  }

  if (data.workingDays && !Object.values(data.workingDays).some(Boolean)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Select at least one working day",
      path: ["workingDays"],
    });
  }
};

const optionalUrlField = z
  .string()
  .trim()
  .max(500)
  .optional()
  .or(z.literal(""))
  .refine((val) => !val || /^https?:\/\/.+/i.test(val), {
    message: "Must be a valid http or https URL",
  });

const communityLinksSchema = z.object({
  whatsapp: optionalUrlField,
  telegram: optionalUrlField,
  discord: optionalUrlField,
  communityUrl: optionalUrlField,
});

const dateOrderRefine = (data, ctx) => {
  if (data.startDate && data.endDate && new Date(data.endDate) < new Date(data.startDate)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "End date must be on or after start date",
      path: ["endDate"],
    });
  }
};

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
  dailyAllocation: optionalNumberField,
  sessionFrequency: z.enum(sessionFrequencies, {
    required_error: "Session frequency is required",
  }),
  workingDays: workingDaysSchema,
  primaryTrainerId: z.string().optional().or(z.literal("")),
  secondaryTrainerIds: z.array(z.string()).optional().default([]),
  remarks: z.string().trim().max(1000).optional().or(z.literal("")),
  communityLinks: communityLinksSchema,
};

const withPlanningRefines = (schema) =>
  schema.superRefine(planningRefine).superRefine(dateOrderRefine);

export const createProgramSchema = withPlanningRefines(z.object(baseProgramFields));

export const updateProgramSchema = withPlanningRefines(
  z.object({
    ...baseProgramFields,
    status: z.enum(programStatuses, { required_error: "Status is required" }),
  })
);

export const calculatePlanSchema = z
  .object({
    deliveryUnit: z.enum(deliveryUnits),
    commitmentValue: z.coerce.number().min(0.01),
    dailyAllocation: optionalNumberField,
    startDate: z.string().min(1),
    sessionFrequency: z.enum(sessionFrequencies),
    workingDays: workingDaysSchema,
    holidayDates: z.array(z.string()).optional(),
    clientHolidayDates: z.array(z.string()).optional(),
  })
  .superRefine(planningRefine);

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
  secondaryTrainerIds: [],
  status: "draft",
  remarks: "",
  communityLinks: { ...defaultCommunityLinks },
};
