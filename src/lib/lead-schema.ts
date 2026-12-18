import { z } from "zod";

/** Shared by the form (instant feedback) and the server (the real check). */
export const contactTopics = [
  { value: "general", label: "A general question" },
  { value: "tickets", label: "Tickets, passes, or my RFID card" },
  { value: "lessons", label: "Lessons" },
  { value: "group", label: "A group trip or school program" },
  { value: "event", label: "Events or a private party" },
] as const;

const name = z.string().trim().min(2, "Enter your name").max(100, "That name is too long");
const email = z.string().trim().toLowerCase().pipe(z.email("Enter an email address like you@example.com")).pipe(z.string().max(200));
const phone = z
  .string()
  .trim()
  .max(30, "That phone number is too long")
  .refine((v) => v === "" || /^[0-9+().\-\s]{7,}$/.test(v), "Enter a phone number with digits only")
  .optional()
  .default("");

export const contactSchema = z.object({
  name,
  email,
  phone,
  topic: z.enum(contactTopics.map((t) => t.value) as [string, ...string[]], { error: "Pick what this is about" }),
  message: z.string().trim().min(5, "Tell us a little more").max(4000, "Please keep it under 4,000 characters"),
});
export type ContactInput = z.infer<typeof contactSchema>;

export const jobSchema = z.object({
  name,
  email,
  phone: z.string().trim().min(7, "Enter a phone number so we can call you").max(30),
  role: z.string().trim().min(2, "Tell us what kind of work you're after").max(120),
  availability: z.string().trim().max(300, "Please keep it under 300 characters").optional().default(""),
  message: z.string().trim().min(5, "Tell us a little about yourself").max(4000),
});
export type JobInput = z.infer<typeof jobSchema>;

/** The honeypot. A field a person never sees; a bot fills it in. */
export const HONEYPOT_FIELD = "company_website";
