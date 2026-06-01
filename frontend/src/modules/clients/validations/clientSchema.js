import { z } from "zod";

export const clientStatuses = ["active", "inactive"];

export const createClientSchema = z.object({
  clientName: z.string().trim().min(1, "Client name is required").max(150),
  location: z.string().trim().min(1, "Location is required").max(150),
  coordinatorName: z.string().trim().min(1, "Coordinator name is required").max(100),
  coordinatorEmail: z
    .string()
    .trim()
    .min(1, "Coordinator email is required")
    .email("Please provide a valid email"),
  coordinatorPhone: z.string().trim().min(1, "Coordinator phone is required").max(20),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const updateClientSchema = createClientSchema.extend({
  status: z.enum(clientStatuses, { required_error: "Status is required" }),
});

export const createClientDefaults = {
  clientName: "",
  location: "",
  coordinatorName: "",
  coordinatorEmail: "",
  coordinatorPhone: "",
  notes: "",
};

export const updateClientDefaults = {
  ...createClientDefaults,
  status: "active",
};
