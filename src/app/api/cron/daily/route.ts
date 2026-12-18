import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { cleanupAnalytics } from "@/lib/analytics";
import { markScheduledPostsLive } from "@/lib/posts";
import { deleteExpiredRateLimits } from "@/lib/rate-limit";

/**
 * Daily housekeeping, called by Vercel Cron (vercel.json) with CRON_SECRET:
 * deletes yesterday's visitor salt and page views older than 13 months,
 * clears expired rate-limit counters, and marks scheduled news posts live.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const results: Record<string, string | number> = {};
  for (const [name, job] of [
    ["analytics", cleanupAnalytics],
    ["rateLimits", deleteExpiredRateLimits],
    ["scheduledPosts", markScheduledPostsLive],
  ] as const) {
    try {
      const value = await job();
      results[name] = typeof value === "number" ? value : "done";
    } catch (err) {
      console.error(`cron: ${name} failed`, err);
      results[name] = "failed";
    }
  }
  revalidateTag("posts", "max");
  revalidateTag("events", "max");
  const failed = Object.values(results).includes("failed");
  return Response.json(results, { status: failed ? 500 : 200 });
}
