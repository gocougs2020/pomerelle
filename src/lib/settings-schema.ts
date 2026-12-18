import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https:\/\//.test(v), "Use a full address starting with https://");

export const businessSchema = z.object({
  name: z.string().trim().min(2, "Enter the business name").max(120),
  phone: z.string().trim().min(7, "Enter the main phone number").max(40),
  snowPhone: z.string().trim().max(40),
  email: z.email("Enter a valid email address").max(200),
  street: z.string().trim().min(3).max(200),
  city: z.string().trim().min(2).max(100),
  region: z.string().trim().length(2, "Use the two-letter state code"),
  postalCode: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "Use a 5-digit ZIP code"),
  facebookUrl: optionalUrl,
  instagramUrl: optionalUrl,
  estoreUrl: z.string().trim().regex(/^https:\/\//, "Use a full address starting with https://").max(300),
});
export type Business = z.infer<typeof businessSchema>;

export const operationsSchema = z.object({
  dayHours: z.string().trim().min(3, "Enter the day hours").max(80),
  nightHours: z.string().trim().max(80),
  /** One short line shown under today's hours, e.g. "Night skiing starts Saturday, December 26." */
  scheduleNote: z.string().trim().max(140),
  /** New snow in 24 hours at or above this turns on the powder-day look. */
  powderDayInches: z.coerce.number().int().min(1).max(48),
});
export type Operations = z.infer<typeof operationsSchema>;

export const notifySchema = z.object({
  leadEmails: z
    .array(z.email("One of the addresses isn't valid"))
    .min(1, "Add at least one address")
    .max(5, "Five addresses at most"),
});
export type Notify = z.infer<typeof notifySchema>;
