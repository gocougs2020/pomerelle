import "server-only";
import { and, desc, eq, gt, isNull, lte, or, sql } from "drizzle-orm";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import { db } from "@/db";
import { alerts } from "@/db/schema";
import { logActivity } from "@/lib/activity";
import { alertSchema, type AlertTone } from "@/lib/content-schema";
import { requirePermission } from "@/lib/session";
import { zonedLocalToUtc } from "@/lib/time";

export type Alert = { id: string; message: string; tone: AlertTone; linkUrl: string | null; linkLabel: string | null };

/** Active alerts for the top of every public page. Rechecked every five minutes for scheduled starts and ends. */
export async function getActiveAlerts(): Promise<Alert[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
  cacheTag("alerts");
  try {
    return await db
      .select({ id: alerts.id, message: alerts.message, tone: alerts.tone, linkUrl: alerts.linkUrl, linkLabel: alerts.linkLabel })
      .from(alerts)
      .where(and(eq(alerts.isActive, true), lte(alerts.startsAt, sql`now()`), or(isNull(alerts.endsAt), gt(alerts.endsAt, sql`now()`))))
      .orderBy(desc(alerts.startsAt))
      .limit(2);
  } catch (err) {
    console.error("alerts: read failed", err);
    return [];
  }
}

export async function listAlertsAdmin() {
  await requirePermission("alerts:edit");
  return db.select().from(alerts).orderBy(desc(alerts.createdAt)).limit(50);
}

export async function saveAlert(id: string | null, input: unknown) {
  const staff = await requirePermission("alerts:edit");
  const parsed = alertSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, issues: parsed.error.issues };
  const { startsAtLocal, endsAtLocal, ...rest } = parsed.data;
  const values = {
    ...rest,
    startsAt: startsAtLocal ? zonedLocalToUtc(startsAtLocal) : new Date(),
    endsAt: endsAtLocal ? zonedLocalToUtc(endsAtLocal) : null,
  };
  if (id) await db.update(alerts).set(values).where(eq(alerts.id, id));
  else await db.insert(alerts).values(values);
  await logActivity(staff, id ? "alert.update" : "alert.create", `${id ? "Updated" : "Posted"} alert: ${rest.message}`);
  updateTag("alerts");
  return { ok: true as const };
}

export async function setAlertActive(id: string, isActive: boolean) {
  const staff = await requirePermission("alerts:edit");
  const [row] = await db.update(alerts).set({ isActive }).where(eq(alerts.id, id)).returning({ message: alerts.message });
  if (row) await logActivity(staff, "alert.toggle", `${isActive ? "Turned on" : "Turned off"} alert: ${row.message}`);
  updateTag("alerts");
}

export async function deleteAlert(id: string) {
  const staff = await requirePermission("alerts:edit");
  const [row] = await db.delete(alerts).where(eq(alerts.id, id)).returning({ message: alerts.message });
  if (row) await logActivity(staff, "alert.delete", `Deleted alert: ${row.message}`);
  updateTag("alerts");
}
