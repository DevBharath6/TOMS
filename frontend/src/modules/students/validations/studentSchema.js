import { z } from "zod";

export const studentStatuses = ["active", "inactive", "completed"];

export const studentStatusLabels = {
  active: "Active",
  inactive: "Inactive",
  completed: "Completed",
};

export const createStudentSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(200),
  clientId: z.string().min(1, "Client is required"),
  programId: z.string().optional().or(z.literal("")),
  email: z
    .union([z.literal(""), z.string().trim().email("Please provide a valid email")])
    .optional(),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  whatsappNumber: z.string().trim().max(20).optional().or(z.literal("")),
  batch: z.string().trim().max(100).optional().or(z.literal("")),
  studentId: z.string().trim().max(50).optional().or(z.literal("")),
  attendancePercentage: z.coerce
    .number()
    .min(0, "Minimum 0%")
    .max(100, "Maximum 100%")
    .optional()
    .or(z.literal("")),
  certificateStatus: z.string().trim().max(100).optional().or(z.literal("")),
  placementStatus: z.string().trim().max(100).optional().or(z.literal("")),
});

export const updateStudentSchema = createStudentSchema.extend({
  status: z.enum(studentStatuses, { required_error: "Status is required" }),
});

export const createStudentDefaults = {
  fullName: "",
  clientId: "",
  programId: "",
  email: "",
  phone: "",
  whatsappNumber: "",
  batch: "",
  studentId: "",
  attendancePercentage: "",
  certificateStatus: "",
  placementStatus: "",
};

export const updateStudentDefaults = {
  ...createStudentDefaults,
  status: "active",
};

export const buildStudentPayload = (values) => ({
  fullName: values.fullName.trim(),
  clientId: values.clientId,
  programId: values.programId || undefined,
  email: values.email?.trim() || "",
  phone: values.phone?.trim() || "",
  whatsappNumber: values.whatsappNumber?.trim() || "",
  batch: values.batch?.trim() || "",
  studentId: values.studentId?.trim().toUpperCase() || undefined,
  attendancePercentage:
    values.attendancePercentage === "" ? undefined : Number(values.attendancePercentage),
  certificateStatus: values.certificateStatus?.trim() || "",
  placementStatus: values.placementStatus?.trim() || "",
  ...(values.status ? { status: values.status } : {}),
});

export const STUDENT_IMPORT_HEADERS = [
  "Full Name",
  "Email",
  "Phone",
  "WhatsApp Number",
  "Client Code",
  "Program Code",
  "Batch",
  "Status",
];
