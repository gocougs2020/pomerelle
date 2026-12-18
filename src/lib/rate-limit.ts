import "server-only";
import { createHmac } from "node:crypto";
import { sql } from "drizzle-orm";
import { db, rowCount, rows } from "@/db";

export type RateLimitResult = { ok: boolean; count: number; retryAfterSeconds: number };

/**
 * Keys carry internet addresses and emails, which the privacy policy says we
 * never save. Only a keyed hash is stored; the part before the first ":" stays
 * readable so a bucket's purpose is still clear (e.g. "track:…").
 */
function storedKey(key: string): string {
  const secret = process.env.BETTER_AUTH_SECRET || "local-development";
  const kind = key.split(":", 1)[0];
  return `${kind}:${createHmac("sha256", secret).update(key).digest("base64url")}`;
}

/**
 * Fixed-window counter stored in Postgres, so it holds across serverless
 * instances. One atomic statement: no read-then-write race.
 */
export async function hitRateLimit(key: string, limit: number, windowSeconds: number): Promise<RateLimitResult> {
  const [row] = await rows<{ count: number; expires_at: Date | string }>(sql`
    INSERT INTO rate_limit_buckets (key, count, expires_at)
    VALUES (${storedKey(key)}, 1, now() + make_interval(secs => ${windowSeconds}))
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN rate_limit_buckets.expires_at <= now() THEN 1 ELSE rate_limit_buckets.count + 1 END,
      expires_at = CASE WHEN rate_limit_buckets.expires_at <= now()
        THEN now() + make_interval(secs => ${windowSeconds}) ELSE rate_limit_buckets.expires_at END
    RETURNING count, expires_at
  `);
  const count = Number(row.count);
  const expiresAt = new Date(row.expires_at).getTime();
  return {
    ok: count <= limit,
    count,
    retryAfterSeconds: Math.max(1, Math.ceil((expiresAt - Date.now()) / 1000)),
  };
}

/** Clears a counter, e.g. the per-address code-request count after a successful sign-in. */
export async function resetRateLimit(key: string): Promise<void> {
  await db.execute(sql`DELETE FROM rate_limit_buckets WHERE key = ${storedKey(key)}`);
}

export async function deleteExpiredRateLimits(): Promise<number> {
  return rowCount(sql`DELETE FROM rate_limit_buckets WHERE expires_at < now() - interval '1 day'`);
}
