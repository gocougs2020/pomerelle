import "server-only";
import { and, desc, eq, gt, lte, sql } from "drizzle-orm";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { logActivity } from "@/lib/activity";
import { isUniqueViolation } from "@/lib/conditions";
import { postSchema } from "@/lib/content-schema";
import { sanitizeRichText } from "@/lib/sanitize";
import { requirePermission } from "@/lib/session";
import { rememberOldSlug } from "@/lib/slug-redirects";
import { zonedLocalToUtc } from "@/lib/time";

export type PostSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  author: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  publishAt: Date;
};

export type PostDetail = PostSummary & { body: string; seoTitle: string | null; seoDescription: string | null; updatedAt: Date };

const summaryColumns = {
  id: posts.id,
  slug: posts.slug,
  title: posts.title,
  excerpt: posts.excerpt,
  author: posts.author,
  imageUrl: posts.imageUrl,
  imageAlt: posts.imageAlt,
  publishAt: posts.publishAt,
};

/** Live = published and its publish time has passed. Scheduling needs no job: the query decides. */
const live = and(eq(posts.status, "published"), lte(posts.publishAt, sql`now()`));

import { POSTS_PER_PAGE } from "@/lib/news-paging";
export { POSTS_PER_PAGE };

export async function getLatestPosts(limit = 3): Promise<PostSummary[]> {
  "use cache";
  // Scheduled posts appear within the hour without a deploy.
  cacheLife("hours");
  cacheTag("posts");
  try {
    return await db.select(summaryColumns).from(posts).where(live).orderBy(desc(posts.publishAt)).limit(limit);
  } catch (err) {
    console.error("posts: latest read failed", err);
    return [];
  }
}

export async function getPostsPage(page: number): Promise<{ posts: PostSummary[]; hasMore: boolean }> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");
  const rows = await db
    .select(summaryColumns)
    .from(posts)
    .where(live)
    .orderBy(desc(posts.publishAt))
    .limit(POSTS_PER_PAGE + 1)
    .offset((page - 1) * POSTS_PER_PAGE);
  return { posts: rows.slice(0, POSTS_PER_PAGE), hasMore: rows.length > POSTS_PER_PAGE };
}

export async function getPostBySlug(slug: string): Promise<PostDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");
  const [row] = await db
    .select({ ...summaryColumns, body: posts.body, seoTitle: posts.seoTitle, seoDescription: posts.seoDescription, updatedAt: posts.updatedAt })
    .from(posts)
    .where(and(live, eq(posts.slug, slug)));
  return row ? { ...row, body: sanitizeRichText(row.body) } : null;
}

export async function getPostSitemapEntries(): Promise<{ slug: string; updatedAt: Date }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");
  return db.select({ slug: posts.slug, updatedAt: posts.updatedAt }).from(posts).where(live).orderBy(desc(posts.publishAt)).limit(1000);
}

/* ── Admin ── */

export async function listPostsAdmin() {
  await requirePermission("news:edit");
  return db
    .select({ ...summaryColumns, status: posts.status, updatedAt: posts.updatedAt, scheduled: sql<boolean>`${posts.status} = 'published' AND ${posts.publishAt} > now()` })
    .from(posts)
    .orderBy(desc(posts.publishAt))
    .limit(200);
}

export async function getPostAdmin(id: string) {
  await requirePermission("news:edit");
  const [row] = await db.select().from(posts).where(eq(posts.id, id));
  return row ?? null;
}

export async function savePost(id: string | null, input: unknown) {
  const staff = await requirePermission("news:edit");
  const parsed = postSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, issues: parsed.error.issues };
  const { publishAtLocal, body, ...rest } = parsed.data;
  const publishAt = zonedLocalToUtc(publishAtLocal);
  const values = { ...rest, body: sanitizeRichText(body), publishAt };
  const goesLive = rest.status === "published" && publishAt.getTime() <= Date.now();

  try {
    const savedId = await db.transaction(async (tx) => {
      if (!id) {
        const [row] = await tx.insert(posts).values({ ...values, everLive: goesLive }).returning({ id: posts.id });
        return row.id;
      }
      const [before] = await tx.select({ slug: posts.slug, everLive: posts.everLive }).from(posts).where(eq(posts.id, id));
      if (!before) throw new Error("not-found");
      if (before.everLive && before.slug !== values.slug) await rememberOldSlug(tx, "news", before.slug, id);
      await tx.update(posts).set({ ...values, ...(goesLive ? { everLive: true } : {}) }).where(eq(posts.id, id));
      return id;
    });
    await logActivity(staff, id ? "post.update" : "post.create", `${id ? "Updated" : "Created"} news post: ${rest.title}`);
    updateTag("posts");
    return { ok: true as const, id: savedId };
  } catch (err) {
    if (isUniqueViolation(err)) {
      return { ok: false as const, issues: [{ code: "custom" as const, path: ["slug"], message: "Another post already uses this web address", input: rest.slug }] };
    }
    if (err instanceof Error && err.message === "not-found") {
      return { ok: false as const, issues: [{ code: "custom" as const, path: [], message: "This post was deleted by someone else.", input: id }] };
    }
    throw err;
  }
}

export async function deletePost(id: string) {
  const staff = await requirePermission("news:edit");
  const [row] = await db.delete(posts).where(eq(posts.id, id)).returning({ title: posts.title });
  if (row) await logActivity(staff, "post.delete", `Deleted news post: ${row.title}`);
  updateTag("posts");
}

/** Scheduled posts that went live since `since`, so everLive can be set (used by the daily job). */
export async function markScheduledPostsLive(): Promise<number> {
  const result = await db.update(posts).set({ everLive: true }).where(and(live, eq(posts.everLive, false), gt(posts.publishAt, sql`now() - interval '30 days'`))).returning({ id: posts.id });
  return result.length;
}
