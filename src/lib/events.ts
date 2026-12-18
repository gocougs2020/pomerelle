import "server-only";
import { and, asc, desc, eq, gte, lt, sql } from "drizzle-orm";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import { db } from "@/db";
import { events } from "@/db/schema";
import { logActivity } from "@/lib/activity";
import { isUniqueViolation } from "@/lib/conditions";
import { eventSchema, type EventKind } from "@/lib/content-schema";
import { sanitizeRichText } from "@/lib/sanitize";
import { requirePermission } from "@/lib/session";
import { rememberOldSlug } from "@/lib/slug-redirects";
import { zonedLocalToUtc } from "@/lib/time";

export type EventSummary = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  kind: EventKind;
  startsAt: Date;
  endsAt: Date | null;
  allDay: boolean;
  location: string | null;
  priceText: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
};

export type EventDetail = EventSummary & {
  body: string;
  registerUrl: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: Date;
};

const summaryColumns = {
  id: events.id,
  slug: events.slug,
  title: events.title,
  summary: events.summary,
  kind: events.kind,
  startsAt: events.startsAt,
  endsAt: events.endsAt,
  allDay: events.allDay,
  location: events.location,
  priceText: events.priceText,
  imageUrl: events.imageUrl,
  imageAlt: events.imageAlt,
};

/** An event stays "upcoming" until it ends (or until the end of its start day). */
const stillOn = sql`coalesce(${events.endsAt}, ${events.startsAt} + interval '12 hours') >= now()`;
const published = eq(events.status, "published");

export async function getUpcomingEvents(limit = 6): Promise<EventSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("events");
  try {
    return await db.select(summaryColumns).from(events).where(and(published, stillOn)).orderBy(asc(events.startsAt)).limit(limit);
  } catch (err) {
    console.error("events: upcoming read failed", err);
    return [];
  }
}

export async function getPastEvents(limit = 6): Promise<EventSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("events");
  return db
    .select(summaryColumns)
    .from(events)
    .where(and(published, sql`not (${stillOn})`))
    .orderBy(desc(events.startsAt))
    .limit(limit);
}

export async function getEventBySlug(slug: string): Promise<EventDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("events");
  const [row] = await db
    .select({
      ...summaryColumns,
      body: events.body,
      registerUrl: events.registerUrl,
      seoTitle: events.seoTitle,
      seoDescription: events.seoDescription,
      updatedAt: events.updatedAt,
    })
    .from(events)
    .where(and(published, eq(events.slug, slug)));
  return row ? { ...row, body: sanitizeRichText(row.body) } : null;
}

export async function getEventSitemapEntries(): Promise<{ slug: string; updatedAt: Date }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("events");
  return db.select({ slug: events.slug, updatedAt: events.updatedAt }).from(events).where(published).orderBy(desc(events.startsAt)).limit(500);
}

/* ── Admin ── */

export async function listEventsAdmin(scope: "upcoming" | "past" | "drafts") {
  await requirePermission("events:edit");
  const where =
    scope === "drafts"
      ? eq(events.status, "draft")
      : scope === "upcoming"
        ? and(published, gte(sql`coalesce(${events.endsAt}, ${events.startsAt})`, sql`now() - interval '12 hours'`))
        : and(published, lt(sql`coalesce(${events.endsAt}, ${events.startsAt})`, sql`now() - interval '12 hours'`));
  return db
    .select({ ...summaryColumns, status: events.status, updatedAt: events.updatedAt })
    .from(events)
    .where(where)
    .orderBy(scope === "past" ? desc(events.startsAt) : asc(events.startsAt))
    .limit(100);
}

export async function getEventAdmin(id: string) {
  await requirePermission("events:edit");
  const [row] = await db.select().from(events).where(eq(events.id, id));
  return row ?? null;
}

export async function saveEvent(id: string | null, input: unknown) {
  const staff = await requirePermission("events:edit");
  const parsed = eventSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, issues: parsed.error.issues };
  const { startsAtLocal, endsAtLocal, body, ...rest } = parsed.data;
  const values = {
    ...rest,
    body: sanitizeRichText(body),
    startsAt: zonedLocalToUtc(startsAtLocal),
    endsAt: endsAtLocal ? zonedLocalToUtc(endsAtLocal) : null,
    everLive: rest.status === "published" ? true : undefined,
  };

  try {
    const savedId = await db.transaction(async (tx) => {
      if (!id) {
        const [row] = await tx.insert(events).values({ ...values, everLive: rest.status === "published" }).returning({ id: events.id });
        return row.id;
      }
      const [before] = await tx.select({ slug: events.slug, everLive: events.everLive }).from(events).where(eq(events.id, id));
      if (!before) throw new Error("not-found");
      if (before.everLive && before.slug !== values.slug) await rememberOldSlug(tx, "events", before.slug, id);
      await tx.update(events).set(values).where(eq(events.id, id));
      return id;
    });
    await logActivity(staff, id ? "event.update" : "event.create", `${id ? "Updated" : "Created"} event: ${rest.title}`);
    updateTag("events");
    return { ok: true as const, id: savedId };
  } catch (err) {
    if (isUniqueViolation(err)) {
      return { ok: false as const, issues: [{ code: "custom" as const, path: ["slug"], message: "Another event already uses this web address", input: rest.slug }] };
    }
    if (err instanceof Error && err.message === "not-found") {
      return { ok: false as const, issues: [{ code: "custom" as const, path: [], message: "This event was deleted by someone else.", input: id }] };
    }
    throw err;
  }
}

export async function deleteEvent(id: string) {
  const staff = await requirePermission("events:edit");
  const [row] = await db.delete(events).where(eq(events.id, id)).returning({ title: events.title });
  if (row) await logActivity(staff, "event.delete", `Deleted event: ${row.title}`);
  updateTag("events");
}

