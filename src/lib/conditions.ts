import "server-only";
import { asc, desc, eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import { z } from "zod";
import { db, rows } from "@/db";
import { lifts, snowReports, trails } from "@/db/schema";
import { logActivity } from "@/lib/activity";
import {
  liftSchema,
  snowReportSchema,
  trailSchema,
  type Difficulty,
  type LiftStatus,
  type MountainStatus,
  type Surface,
} from "@/lib/conditions-schema";
import { requirePermission } from "@/lib/session";
import { TIME_ZONE } from "@/lib/time";

export type SnowReport = {
  id: string;
  reportedAt: Date;
  mountainStatus: MountainStatus;
  statusNote: string | null;
  newSnow24h: number;
  newSnow48h: number;
  newSnowSinceClose: number | null;
  baseDepth: number;
  seasonTotal: number;
  surface: Surface | null;
  summitTempF: number | null;
  baseTempF: number | null;
  groomersChoice: string | null;
  roadConditions: string | null;
  comments: string | null;
  authorName: string | null;
};

export type Lift = { id: string; name: string; kind: string; status: LiftStatus; runsAtNight: boolean; note: string | null; sortOrder: number };
export type Trail = {
  id: string;
  name: string;
  kind: "trail" | "park";
  difficulty: Difficulty | null;
  parkSize: string | null;
  liftId: string | null;
  isOpen: boolean;
  isGroomed: boolean;
  litAtNight: boolean;
  note: string | null;
  sortOrder: number;
};

export type SnowDay = { date: string; inches: number };

export type Conditions = {
  report: SnowReport | null;
  lifts: Lift[];
  trails: Trail[];
  /** The three most recent days with new snow, newest first. */
  lastSnowfalls: SnowDay[];
  /** New snow per day this season (one value per reported day), oldest first. */
  season: SnowDay[];
  counts: { liftsOpen: number; lifts: number; trailsOpen: number; trails: number; groomed: number; parksOpen: number; parks: number };
};

const reportColumns = {
  id: snowReports.id,
  reportedAt: snowReports.reportedAt,
  mountainStatus: snowReports.mountainStatus,
  statusNote: snowReports.statusNote,
  newSnow24h: snowReports.newSnow24h,
  newSnow48h: snowReports.newSnow48h,
  newSnowSinceClose: snowReports.newSnowSinceClose,
  baseDepth: snowReports.baseDepth,
  seasonTotal: snowReports.seasonTotal,
  surface: snowReports.surface,
  summitTempF: snowReports.summitTempF,
  baseTempF: snowReports.baseTempF,
  groomersChoice: snowReports.groomersChoice,
  roadConditions: snowReports.roadConditions,
  comments: snowReports.comments,
  authorName: snowReports.authorName,
};

const liftColumns = {
  id: lifts.id,
  name: lifts.name,
  kind: lifts.kind,
  status: lifts.status,
  runsAtNight: lifts.runsAtNight,
  note: lifts.note,
  sortOrder: lifts.sortOrder,
};

const trailColumns = {
  id: trails.id,
  name: trails.name,
  kind: trails.kind,
  difficulty: trails.difficulty,
  parkSize: trails.parkSize,
  liftId: trails.liftId,
  isOpen: trails.isOpen,
  isGroomed: trails.isGroomed,
  litAtNight: trails.litAtNight,
  note: trails.note,
  sortOrder: trails.sortOrder,
};

/** The season starts October 1 (Pomerelle is "one of the earliest ski resorts to open"). */
function seasonStart(now = new Date()): Date {
  const year = now.getUTCMonth() >= 8 ? now.getUTCFullYear() : now.getUTCFullYear() - 1;
  return new Date(Date.UTC(year, 9, 1, 6)); // Oct 1, ~midnight Mountain Time
}

async function loadConditions(): Promise<Conditions> {
  // Independent reads, run together.
  const [latest, liftRows, trailRows, daily] = await Promise.all([
    db.select(reportColumns).from(snowReports).orderBy(desc(snowReports.reportedAt)).limit(1),
    db.select(liftColumns).from(lifts).orderBy(asc(lifts.sortOrder), asc(lifts.name)).limit(50),
    db.select(trailColumns).from(trails).orderBy(asc(trails.sortOrder), asc(trails.name)).limit(300),
    // One value per local day: that day's newest report.
    rows<{ day: string; inches: number }>(sql`
      SELECT DISTINCT ON (local_day) to_char(local_day, 'YYYY-MM-DD') AS day, new_snow_24h AS inches
      FROM (
        SELECT (reported_at AT TIME ZONE ${TIME_ZONE})::date AS local_day, reported_at, new_snow_24h
        FROM snow_reports
        WHERE reported_at >= ${seasonStart().toISOString()}
      ) r
      ORDER BY local_day, reported_at DESC
      LIMIT 300
    `),
  ]);

  const season = daily.map((r) => ({ date: String(r.day), inches: Number(r.inches) }));
  const lastSnowfalls = season.filter((d) => d.inches > 0).slice(-3).reverse();
  const runs = trailRows.filter((t) => t.kind === "trail");
  const parks = trailRows.filter((t) => t.kind === "park");

  return {
    report: latest[0] ?? null,
    lifts: liftRows,
    trails: trailRows,
    lastSnowfalls,
    season,
    counts: {
      liftsOpen: liftRows.filter((l) => l.status === "open").length,
      lifts: liftRows.length,
      trailsOpen: runs.filter((t) => t.isOpen).length,
      trails: runs.length,
      groomed: runs.filter((t) => t.isGroomed).length,
      parksOpen: parks.filter((t) => t.isOpen).length,
      parks: parks.length,
    },
  };
}

/** Public, cached. Refreshed the moment a report is published (updateTag) and hourly as a backstop. */
export async function getConditions(): Promise<Conditions> {
  "use cache";
  cacheLife("hours");
  cacheTag("conditions");
  return loadConditions();
}

/** The admin editor reads fresh data. */
export async function getConditionsForEditor(): Promise<Conditions> {
  await requirePermission("conditions:edit");
  return loadConditions();
}

export async function listReportHistory(limit = 30) {
  await requirePermission("conditions:edit");
  return db
    .select(reportColumns)
    .from(snowReports)
    .orderBy(desc(snowReports.reportedAt))
    .limit(Math.min(limit, 100));
}

export type PublishResult =
  | { ok: true; reportId: string }
  | { ok: false; issues: z.core.$ZodIssue[] };

/**
 * Publishes a new snow report and the lift and trail status that goes with it,
 * all or nothing.
 */
export async function publishSnowReport(input: unknown): Promise<PublishResult> {
  const staff = await requirePermission("conditions:edit");
  const parsed = snowReportSchema.safeParse(input);
  if (!parsed.success) return { ok: false, issues: parsed.error.issues };
  const { lifts: liftUpdates, trails: trailUpdates, ...report } = parsed.data;

  const reportId = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(snowReports)
      .values({ ...report, authorId: staff.id, authorName: staff.name || staff.email })
      .returning({ id: snowReports.id });
    for (const l of liftUpdates) {
      await tx.update(lifts).set({ status: l.status }).where(eq(lifts.id, l.id));
    }
    for (const t of trailUpdates) {
      await tx.update(trails).set({ isOpen: t.isOpen, isGroomed: t.isGroomed }).where(eq(trails.id, t.id));
    }
    return row.id;
  });

  await logActivity(
    staff,
    "snow-report.publish",
    `Published the snow report: ${report.newSnow24h}" new, ${report.baseDepth}" base`,
  );
  updateTag("conditions");
  return { ok: true, reportId };
}

/** Fixes a typo in an already-published report without changing lifts or trails. */
export async function correctSnowReport(id: string, input: unknown): Promise<PublishResult> {
  const staff = await requirePermission("conditions:edit");
  const parsed = snowReportSchema.safeParse(input);
  if (!parsed.success) return { ok: false, issues: parsed.error.issues };
  const report: Partial<typeof parsed.data> = { ...parsed.data };
  delete report.lifts;
  delete report.trails;
  const updated = await db.update(snowReports).set(report).where(eq(snowReports.id, id)).returning({ id: snowReports.id });
  if (!updated.length) return { ok: false, issues: [{ code: "custom", path: [], message: "That report no longer exists.", input: id }] };
  await logActivity(staff, "snow-report.correct", "Corrected a published snow report");
  updateTag("conditions");
  return { ok: true, reportId: id };
}

/* ── Lifts and trails (the list itself, not today's status) ── */

export async function saveLift(id: string | null, input: unknown) {
  const staff = await requirePermission("conditions:edit");
  const parsed = liftSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, issues: parsed.error.issues };
  try {
    if (id) await db.update(lifts).set(parsed.data).where(eq(lifts.id, id));
    else await db.insert(lifts).values(parsed.data);
  } catch (err) {
    if (isUniqueViolation(err)) return { ok: false as const, issues: [dupIssue("name", "There's already a lift with that name")] };
    throw err;
  }
  await logActivity(staff, id ? "lift.update" : "lift.create", `${id ? "Updated" : "Added"} lift ${parsed.data.name}`);
  updateTag("conditions");
  return { ok: true as const };
}

export async function deleteLift(id: string) {
  const staff = await requirePermission("conditions:edit");
  const [row] = await db.delete(lifts).where(eq(lifts.id, id)).returning({ name: lifts.name });
  if (row) await logActivity(staff, "lift.delete", `Removed lift ${row.name}`);
  updateTag("conditions");
}

export async function saveTrail(id: string | null, input: unknown) {
  const staff = await requirePermission("conditions:edit");
  const parsed = trailSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, issues: parsed.error.issues };
  try {
    if (id) await db.update(trails).set(parsed.data).where(eq(trails.id, id));
    else await db.insert(trails).values(parsed.data);
  } catch (err) {
    if (isUniqueViolation(err)) return { ok: false as const, issues: [dupIssue("name", "There's already a run with that name")] };
    throw err;
  }
  await logActivity(staff, id ? "trail.update" : "trail.create", `${id ? "Updated" : "Added"} ${parsed.data.name}`);
  updateTag("conditions");
  return { ok: true as const };
}

export async function deleteTrail(id: string) {
  const staff = await requirePermission("conditions:edit");
  const [row] = await db.delete(trails).where(eq(trails.id, id)).returning({ name: trails.name });
  if (row) await logActivity(staff, "trail.delete", `Removed ${row.name}`);
  updateTag("conditions");
}

export function isUniqueViolation(err: unknown): boolean {
  const e = err as { code?: string; cause?: { code?: string } };
  return e?.code === "23505" || e?.cause?.code === "23505";
}

function dupIssue(field: string, message: string): z.core.$ZodIssue {
  return { code: "custom", path: [field], message, input: undefined };
}
