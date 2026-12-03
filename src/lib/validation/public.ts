import { z } from "zod";

/**
 * Public form schemas — shared by React Hook Form (client) and the API
 * routes (server). Error messages are dictionary keys under `forms.*` so
 * the UI can show them in the active language.
 */
export type FormErrorKey =
  | "required"
  | "invalidEmail"
  | "invalidPhone"
  | "tooShort"
  | "tooLong"
  | "invalidDate";

const PHONE_RE = /^\+?[0-9\s\-()]{7,20}$/;

const name = z.string().trim().min(1, "required").min(2, "tooShort").max(120, "tooLong");
const email = z.string().trim().min(1, "required").max(200, "tooLong").email("invalidEmail");
const phone = z.string().trim().min(1, "required").regex(PHONE_RE, "invalidPhone");
const locale = z.enum(["en", "ar"]).default("en");

/** Anti-spam fields: a hidden honeypot and the time the form was rendered. */
const spamFields = {
  website: z.string().max(0).optional().default(""),
  startedAt: z.coerce.number().optional(),
};

export const contactSchema = z.object({
  name,
  email,
  phone,
  subject: z.string().trim().min(1, "required").min(2, "tooShort").max(200, "tooLong"),
  message: z.string().trim().min(1, "required").min(10, "tooShort").max(4000, "tooLong"),
  locale,
  ...spamFields,
});

export const enquirySchema = z.object({
  name,
  email,
  phone,
  message: z.string().trim().min(1, "required").min(10, "tooShort").max(4000, "tooLong"),
  propertyId: z.string().min(1),
  locale,
  ...spamFields,
});

/** Today's date in Qatar as YYYY-MM-DD (Asia/Qatar has no DST). */
export function todayInQatar() {
  return new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);
}

export const viewingSchema = z.object({
  name,
  email,
  phone,
  preferredDate: z
    .string()
    .min(1, "required")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "invalidDate")
    .refine((d) => d >= todayInQatar(), "invalidDate"),
  preferredTime: z.enum(["morning", "afternoon", "evening"], { message: "required" }),
  message: z.string().trim().max(2000, "tooLong").optional().default(""),
  propertyId: z.string().min(1),
  locale,
  ...spamFields,
});

export const newsletterSchema = z.object({
  email,
  locale,
  website: z.string().max(0).optional().default(""),
});

export type ContactInput = z.input<typeof contactSchema>;
export type EnquiryInput = z.input<typeof enquirySchema>;
export type ViewingInput = z.input<typeof viewingSchema>;
export type NewsletterInput = z.input<typeof newsletterSchema>;
