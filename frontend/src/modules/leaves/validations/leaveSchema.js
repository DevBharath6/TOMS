import { z } from "zod";
import { leaveTypes } from "@/modules/leaves/constants/leaveLabels";

export const createLeaveSchema = z
  .object({
    leaveType: z.enum(leaveTypes, { required_error: "Leave type is required" }),
    fromDate: z.string().min(1, "From date is required"),
    toDate: z.string().min(1, "To date is required"),
    reason: z.string().trim().min(1, "Reason is required").max(1000),
  })
  .refine((data) => data.toDate >= data.fromDate, {
    message: "To date must be on or after from date",
    path: ["toDate"],
  });

export const leaveDefaultValues = {
  leaveType: "casual",
  fromDate: "",
  toDate: "",
  reason: "",
};
