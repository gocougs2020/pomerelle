import "server-only";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { redirects } from "@/db/schema";
import { logActivity } from "./activity";
import { isUniqueViolation } from "./conditions";
import { reservedPrefixes, redirectSchema } from "./redirect-schema";
import { requirePermission } from "./session";
import { staticPaths } from "./site-paths";

export type RedirectRow = typeof redirects.$inferSelect;

export async function listRedirects() {
  await requirePermission("redirects:edit");
  return db.select().from(redirects).orderBy(asc(redirects.fromPath));
}

export async function saveRedirect(id: string | null, input: unknown) {
  const staff = await requirePermission("redirects:edit");
  const parsed = redirectSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, issues: parsed.error.issues };
  const d = parsed.data;
  if (staticPaths.includes(d.fromPath) || reservedPrefixes.some((p) => d.fromPath === p || d.fromPath.startsWith(`${p}/`))) {
    return {
      ok: false as const,
      issues: [{ path: ["fromPath"], message: "That's a page on this site. Edit or unpublish the page instead of redirecting it." }],
    };
  }
  // Avoid loops: the destination may not itself be a redirect source.
  const [chain] = await db.select({ id: redirects.id }).from(redirects).where(eq(redirects.fromPath, d.destination.toLowerCase())).limit(1);
  if (chain && chain.id !== id) {
    return { ok: false as const, issues: [{ path: ["destination"], message: "That address already redirects somewhere else. Point straight at the final page." }] };
  }
  const values = { fromPath: d.fromPath, destination: d.destination, permanent: d.permanent, enabled: d.enabled, note: d.note || null };
  try {
    if (id) await db.update(redirects).set(values).where(eq(redirects.id, id));
    else await db.insert(redirects).values(values);
  } catch (err) {
    if (isUniqueViolation(err)) return { ok: false as const, issues: [{ path: ["fromPath"], message: "There's already a redirect from that path." }] };
    throw err;
  }
  await logActivity(staff, "redirect.save", `${id ? "Updated" : "Added"} redirect ${d.fromPath} → ${d.destination}`);
  return { ok: true as const };
}

export async function deleteRedirect(id: string) {
  const staff = await requirePermission("redirects:edit");
  const [row] = await db.delete(redirects).where(eq(redirects.id, id)).returning({ fromPath: redirects.fromPath });
  if (row) await logActivity(staff, "redirect.delete", `Removed redirect from ${row.fromPath}`);
  return Boolean(row);
}
