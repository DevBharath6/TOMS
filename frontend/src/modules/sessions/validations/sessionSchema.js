import { z } from "zod";
import {
  deliveryModes,
  sessionStatuses,
  attendanceStatuses,
  normalizeTime,
} from "@/modules/sessions/constants/sessionLabels";

const timeField = z.preprocess(
  (value) => normalizeTime(value),
  z.string().regex(/^\d{2}:\d{2}$/, "Time must be HH:mm")
);

const scheduleFields = {
  programId: z.string().min(1, "Program is required"),
  trainerId: z.string().min(1, "Primary trainer is required"),
  secondaryTrainerIds: z.array(z.string()).optional().default([]),
  roomId: z.string().optional().or(z.literal("")),
  sessionDate: z.string().min(1, "Session date is required"),
  startTime: timeField,
  endTime: timeField,
  deliveryMode: z.enum(deliveryModes, { required_error: "Delivery mode is required" }),
  topicCovered: z.string().trim().max(300).optional().or(z.literal("")),
  meetingLink: z.string().trim().max(500).optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
};

export const createSessionSchema = z.object(scheduleFields);

export const updateSessionSchema = z.object(scheduleFields);

export const rescheduleSessionSchema = z.object({
  ...scheduleFields,
  rescheduleReason: z.string().trim().min(1, "Reschedule reason is required").max(500),
});

export const sessionNotesSchema = z.object({
  notes: z.string().trim().max(2000),
});

export const sessionDefaultValues = {
  programId: "",
  trainerId: "",
  secondaryTrainerIds: [],
  roomId: "",
  sessionDate: "",
  startTime: "10:00",
  endTime: "12:00",
  deliveryMode: "online",
  topicCovered: "",
  meetingLink: "",
  notes: "",
};

export const completeSessionSchema = z.object({
  attendanceStatus: z.enum(attendanceStatuses).optional(),
});
