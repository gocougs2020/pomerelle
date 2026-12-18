import { sql } from "drizzle-orm";
import { db, rows } from "@/db";

/**
 * Lookups for the request proxy (src/proxy.ts), which runs before any page.
 * Kept free of caching and rendering imports. One round trip each.
 */

export type SlugOutcome = { kind: "ok" } | { kind: "moved"; slug: string } | { kind: "missing" };

const liveCondition = {
  events: sql`e.status = 'published'`,
  news: sql`e.status = 'published' AND e.publish_at <= now()`,
};

/** Is this event or news slug live; if not, was it renamed (and to what)? */
export async function resolveSlug(collection: "events" | "news", slug: string): Promise<SlugOutcome> {
  const table = collection === "events" ? sql.raw("events") : sql.raw("posts");
  const live = liveCondition[collection];
  const [row] = await rows<{ live: boolean; moved_to: string | null }>(sql`
    SELECT
      EXISTS (SELECT 1 FROM ${table} e WHERE e.slug = ${slug} AND ${live}) AS live,
      (SELECT e.slug FROM slug_redirects r JOIN ${table} e ON e.id = r.target_id
        WHERE r.collection = ${collection} AND r.from_slug = ${slug} AND ${live} LIMIT 1) AS moved_to
  `);
  if (row?.live) return { kind: "ok" };
  if (row?.moved_to) {
    void db.execute(sql`UPDATE slug_redirects SET hits = hits + 1, last_hit_at = now()
      WHERE collection = ${collection} AND from_slug = ${slug}`).catch(() => {});
    return { kind: "moved", slug: row.moved_to };
  }
  return { kind: "missing" };
}

/** Does page `page` of the news list have any posts? (Page size matches POSTS_PER_PAGE in lib/posts.) */
export async function newsPageExists(page: number, perPage: number): Promise<boolean> {
  const [row] = await rows<{ n: number }>(sql`
    SELECT count(*)::int AS n FROM posts e WHERE ${liveCondition.news}
  `);
  return Number(row?.n ?? 0) > (page - 1) * perPage;
}

/** A redirect an Admin added in Admin > Redirects. Counts the hit. */
export async function findAdminRedirect(path: string): Promise<{ destination: string; permanent: boolean } | null> {
  const normalized = (path.length > 1 ? path.replace(/\/+$/, "") : path).toLowerCase();
  const [row] = await rows<{ destination: string; permanent: boolean }>(sql`
    UPDATE redirects SET hits = hits + 1, last_hit_at = now()
    WHERE from_path = ${normalized} AND enabled
    RETURNING destination, permanent
  `);
  return row ?? null;
}
