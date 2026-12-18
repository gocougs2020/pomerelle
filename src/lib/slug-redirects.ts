import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db, type Database } from "@/db";
import { slugRedirects } from "@/db/schema";

type Collection = "events" | "news";
type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];

/** Records an old slug when a live event or post is renamed, flattening chains to one hop. */
export async function rememberOldSlug(tx: Tx, collection: Collection, fromSlug: string, targetId: string) {
  await tx
    .insert(slugRedirects)
    .values({ collection, fromSlug, targetId })
    .onConflictDoUpdate({ target: [slugRedirects.collection, slugRedirects.fromSlug], set: { targetId } });
}

/** Finds the record an old slug now points at, and counts the hit. */
export async function findSlugRedirect(collection: Collection, fromSlug: string): Promise<string | null> {
  const [row] = await db
    .update(slugRedirects)
    .set({ hits: sql`${slugRedirects.hits} + 1`, lastHitAt: sql`now()` })
    .where(and(eq(slugRedirects.collection, collection), eq(slugRedirects.fromSlug, fromSlug)))
    .returning({ targetId: slugRedirects.targetId });
  return row?.targetId ?? null;
}
