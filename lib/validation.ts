import { z } from "zod";
import { services } from "./services";

const serviceTitles = services.map((s) => s.title);

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(100, "Name is too long."),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(200, "Email is too long."),
  business: z.string().trim().max(150, "Business name is too long.").optional().default(""),
  service: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine((v) => v === "" || serviceTitles.includes(v), "Choose a service from the list."),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a little more (at least 10 characters).")
    .max(3000, "Message is too long (maximum 3000 characters)."),
  // Honeypot: real visitors never see or fill this field.
  website: z.string().optional().default(""),
});

export type ContactInput = z.infer<typeof contactSchema>;
