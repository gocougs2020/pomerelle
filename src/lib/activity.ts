import "server-only";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { activityLog } from "@/db/schema";
import type { Staff } from "@/lib/session";
import { requirePermission } from "@/lib/session";

/** Records who did what in the admin. Never blocks the action it describes. */
export async function logActivity(staff: Pick<Staff, "id" | "name" | "email">, action: string, summary: string) {
  try {
    await db.insert(activityLog).values({
      actorId: staff.id,
      actorName: staff.name || staff.email,
      action,
      summary: summary.slice(0, 300),
    });
  } catch (err) {
    console.error("activity log write failed", err);
  }
}

export async function listRecentActivity(limit = 12) {
  await requirePermission("activity:view");
  return db
    .select({
      id: activityLog.id,
      actorName: activityLog.actorName,
      action: activityLog.action,
      summary: activityLog.summary,
      createdAt: activityLog.createdAt,
    })
    .from(activityLog)
    .orderBy(desc(activityLog.createdAt))
    .limit(Math.min(limit, 50));
}
