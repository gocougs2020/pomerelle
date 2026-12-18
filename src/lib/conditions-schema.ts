import { z } from "zod";

export const mountainStatuses = ["open", "delayed", "closed-today", "preseason", "closed-for-season"] as const;
export type MountainStatus = (typeof mountainStatuses)[number];

export const mountainStatusLabels: Record<MountainStatus, string> = {
  open: "Open today",
  delayed: "Opening late",
  "closed-today": "Closed today",
  preseason: "Opening soon",
  "closed-for-season": "Closed for the season",
};

export const surfaces = ["powder", "packed-powder", "machine-groomed", "variable", "wind-packed", "hardpack", "spring"] as const;
export type Surface = (typeof surfaces)[number];

export const surfaceLabels: Record<Surface, string> = {
  powder: "Powder",
  "packed-powder": "Packed powder",
  "machine-groomed": "Machine groomed",
  variable: "Variable",
  "wind-packed": "Wind packed",
  hardpack: "Hardpack",
  spring: "Spring conditions",
};

export const liftStatuses = ["open", "closed", "hold", "scheduled"] as const;
export type LiftStatus = (typeof liftStatuses)[number];
export const liftStatusLabels: Record<LiftStatus, string> = {
  open: "Open",
  closed: "Closed",
  hold: "On hold",
  scheduled: "Opens later",
};

export const difficulties = ["beginner", "intermediate", "advanced", "expert"] as const;
export type Difficulty = (typeof difficulties)[number];
export const difficultyLabels: Record<Difficulty, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  expert: "Expert",
};

const inches = (label: string) =>
  z.coerce.number({ error: `Enter ${label} in inches` }).int(`Use whole inches for ${label}`).min(0, `${label} can't be negative`).max(600, `${label} looks too high`);

const optionalTemp = z
  .union([z.literal(""), z.coerce.number().int().min(-60).max(90)])
  .transform((v) => (v === "" ? null : v));

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep it under ${max} characters`)
    .transform((v) => (v === "" ? null : v));

export const snowReportSchema = z
  .object({
    mountainStatus: z.enum(mountainStatuses),
    statusNote: optionalText(140),
    newSnow24h: inches("24-hour snow").refine((v) => v <= 72, "24-hour snow looks too high"),
    newSnow48h: inches("48-hour snow").refine((v) => v <= 120, "48-hour snow looks too high"),
    newSnowSinceClose: z
      .union([z.literal(""), inches("Since-close snow")])
      .transform((v) => (v === "" ? null : v)),
    baseDepth: inches("base depth"),
    seasonTotal: inches("season total").refine((v) => v <= 1200, "Season total looks too high"),
    surface: z.union([z.literal(""), z.enum(surfaces)]).transform((v) => (v === "" ? null : v)),
    summitTempF: optionalTemp,
    baseTempF: optionalTemp,
    groomersChoice: optionalText(120),
    roadConditions: optionalText(600),
    comments: optionalText(1200),
    lifts: z.array(z.object({ id: z.uuid(), status: z.enum(liftStatuses) })).max(30),
    trails: z
      .array(z.object({ id: z.uuid(), isOpen: z.boolean(), isGroomed: z.boolean() }))
      .max(200),
  })
  .refine((r) => r.newSnow48h >= r.newSnow24h, {
    path: ["newSnow48h"],
    message: "48-hour snow should be at least the 24-hour amount",
  });

export type SnowReportInput = z.input<typeof snowReportSchema>;

export const liftSchema = z.object({
  name: z.string().trim().min(2, "Name the lift").max(60),
  kind: z.string().trim().min(2, "Say what kind of lift it is").max(40),
  runsAtNight: z.boolean(),
  note: optionalText(140),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

export const trailSchema = z.object({
  name: z.string().trim().min(2, "Name the run").max(60),
  kind: z.enum(["trail", "park"]),
  difficulty: z.union([z.literal(""), z.enum(difficulties)]).transform((v) => (v === "" ? null : v)),
  parkSize: z.union([z.literal(""), z.enum(["S", "M", "L", "XL"])]).transform((v) => (v === "" ? null : v)),
  liftId: z.union([z.literal(""), z.uuid()]).transform((v) => (v === "" ? null : v)),
  litAtNight: z.boolean(),
  note: optionalText(140),
  sortOrder: z.coerce.number().int().min(0).max(999),
});
