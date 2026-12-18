import "server-only";
import { sql } from "drizzle-orm";
import { db, rowCount, rows } from "@/db";

export type RateLimitResult = { ok: boolean; count: number; retryAfterSeconds: number };

/**
 * Fixed-window counter stored in Postgres, so it holds across serverless
 * instances. One atomic statement: no read-then-write race.
 */
export async function hitRateLimit(key: string, limit: number, windowSeconds: number): Promise<RateLimitResult> {
  const [row] = await rows<{ count: number; expires_at: Date | string }>(sql`
    INSERT INTO rate_limit_buckets (key, count, expires_at)
    VALUES (${key}, 1, now() + make_interval(secs => ${windowSeconds}))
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
  await db.execute(sql`DELETE FROM rate_limit_buckets WHERE key = ${key}`);
}

export async function deleteExpiredRateLimits(): Promise<number> {
  return rowCount(sql`DELETE FROM rate_limit_buckets WHERE expires_at < now() - interval '1 day'`);
}
