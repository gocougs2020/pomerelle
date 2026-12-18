import { z } from "zod";
import { slugPattern } from "@/lib/slug";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep it under ${max} characters`)
    .transform((v) => (v === "" ? null : v));

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https:\/\/[^\s]+$/.test(v) || /^\/(?![/\\])\S*$/.test(v), "Use a full address starting with https:// or a page on this site starting with /")
  .transform((v) => (v === "" ? null : v));

/** Mountain-time wall clock from a datetime-local input, e.g. "2027-02-27T10:00". */
const localDateTime = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Pick a date and time");

export const eventKinds = ["race", "learn", "family", "night", "community", "deal"] as const;
export type EventKind = (typeof eventKinds)[number];
export const eventKindLabels: Record<EventKind, string> = {
  race: "Race",
  learn: "Learn to ski",
  family: "Family",
  night: "Night skiing",
  community: "Community",
  deal: "Deal",
};

const slug = z.string().trim().toLowerCase().regex(slugPattern, "Use lowercase letters, numbers, and dashes").max(80);

export const eventSchema = z
  .object({
    title: z.string().trim().min(3, "Give the event a name").max(120),
    slug,
    summary: z.string().trim().min(10, "Write a sentence or two about it").max(300),
    body: z.string().max(50_000),
    kind: z.enum(eventKinds),
    startsAtLocal: localDateTime,
    endsAtLocal: z.union([z.literal(""), localDateTime]),
    allDay: z.boolean(),
    location: optionalText(120),
    priceText: optionalText(120),
    registerUrl: optionalUrl,
    imageUrl: optionalUrl,
    imageAlt: optionalText(200),
    status: z.enum(["draft", "published"]),
    seoTitle: optionalText(80),
    seoDescription: optionalText(200),
  })
  .refine((e) => !e.imageUrl || !!e.imageAlt, { path: ["imageAlt"], message: "Describe the photo for people who can't see it" })
  .refine((e) => !e.endsAtLocal || e.endsAtLocal >= e.startsAtLocal, { path: ["endsAtLocal"], message: "The end is before the start" });

export const postSchema = z
  .object({
    title: z.string().trim().min(3, "Give the post a title").max(140),
    slug,
    excerpt: z.string().trim().min(10, "Write a one-line summary").max(300),
    body: z.string().max(100_000),
    author: optionalText(80),
    imageUrl: optionalUrl,
    imageAlt: optionalText(200),
    status: z.enum(["draft", "published"]),
    publishAtLocal: localDateTime,
    seoTitle: optionalText(80),
    seoDescription: optionalText(200),
  })
  .refine((p) => !p.imageUrl || !!p.imageAlt, { path: ["imageAlt"], message: "Describe the photo for people who can't see it" });

export const alertTones = ["info", "powder", "caution", "closure"] as const;
export type AlertTone = (typeof alertTones)[number];
export const alertToneLabels: Record<AlertTone, string> = {
  info: "News",
  powder: "Powder",
  caution: "Heads up",
  closure: "Closure",
};

export const alertSchema = z.object({
  message: z.string().trim().min(5, "Write the alert").max(160, "Keep alerts under 160 characters so they fit on a phone"),
  tone: z.enum(alertTones),
  linkUrl: optionalUrl,
  linkLabel: optionalText(40),
  startsAtLocal: z.union([z.literal(""), localDateTime]),
  endsAtLocal: z.union([z.literal(""), localDateTime]),
  isActive: z.boolean(),
});
