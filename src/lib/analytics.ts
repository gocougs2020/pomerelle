import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, count, countDistinct, desc, eq, gte, isNotNull, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { analyticsSalts, leads, pageViews } from "@/db/schema";
import { requirePermission } from "./session";
import { TIME_ZONE, localDateKey } from "./time";

/**
 * Anonymous traffic counting. Nothing is stored on the visitor's device. A
 * visitor is a hash of IP + user agent + site + a salt that changes daily and
 * is then deleted, so it can't be reversed or matched across days. The IP and
 * user agent themselves are never written down.
 */

export const trackKinds = ["view", "call", "buy", "directions"] as const;
export type TrackKind = (typeof trackKinds)[number];

const BOT_UA = /bot|crawl|spider|slurp|facebookexternalhit|preview|headless|lighthouse|pingdom|uptime|monitor|curl|wget|python|axios|node-fetch|go-http/i;

export const isBotUserAgent = (ua: string) => ua === "" || BOT_UA.test(ua);

export function deviceFrom(ua: string): "phone" | "tablet" | "desktop" {
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) return "tablet";
  if (/Mobi|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua)) return "phone";
  return "desktop";
}

async function saltFor(day: string): Promise<string> {
  const fresh = randomBytes(32).toString("hex");
  const [row] = await db
    .insert(analyticsSalts)
    .values({ day, salt: fresh })
    .onConflictDoUpdate({ target: analyticsSalts.day, set: { day } })
    .returning({ salt: analyticsSalts.salt });
  return row.salt;
}

export function hashVisitor(salt: string, ip: string, ua: string, site: string) {
  return createHash("sha256").update(`${salt}|${site}|${ip}|${ua}`).digest("base64url").slice(0, 22);
}

export type TrackInput = {
  kind: TrackKind;
  path: string;
  referrer: string | null;
  utm: { source?: string; medium?: string; campaign?: string };
  ip: string;
  userAgent: string;
  host: string;
  country: string | null;
  region: string | null;
};

const clip = (v: string | undefined | null, n = 120) => (v ? v.slice(0, n) : null);

export async function recordView(input: TrackInput) {
  const day = localDateKey(new Date());
  const salt = await saltFor(day);
  let referrerHost: string | null = null;
  if (input.referrer) {
    try {
      const host = new URL(input.referrer).hostname.replace(/^www\./, "");
      if (host && host !== input.host.replace(/^www\./, "").split(":")[0]) referrerHost = host;
    } catch {
      /* not a URL: ignore */
    }
  }
  await db.insert(pageViews).values({
    kind: input.kind,
    path: input.path.slice(0, 300),
    referrerHost: clip(referrerHost),
    utmSource: clip(input.utm.source),
    utmMedium: clip(input.utm.medium),
    utmCampaign: clip(input.utm.campaign),
    device: deviceFrom(input.userAgent),
    country: clip(input.country, 4),
    region: clip(input.region, 8),
    visitorHash: hashVisitor(salt, input.ip, input.userAgent, input.host),
  });
}

/** Daily cleanup: drop old salts (so hashes can't be recomputed) and views older than 13 months. */
export async function cleanupAnalytics() {
  const today = localDateKey(new Date());
  await db.delete(analyticsSalts).where(sql`${analyticsSalts.day} < ${today}::date`);
  await db.delete(pageViews).where(sql`${pageViews.createdAt} < now() - interval '13 months'`);
}

/* ───────────────────────────── Dashboard (SQL aggregates only) ───────────────────────────── */

export const trafficRanges = [7, 30, 90, 365] as const;
export type TrafficRange = (typeof trafficRanges)[number];

export async function trafficReport(days: TrafficRange) {
  await requirePermission("traffic:view");
  const since = sql`now() - make_interval(days => ${days})`;
  const inRange = gte(pageViews.createdAt, since);
  const views = and(inRange, eq(pageViews.kind, "view"));
  // The zone is inlined (a constant) so GROUP BY and SELECT are the identical expression.
  const localDay = sql<string>`to_char((${pageViews.createdAt} AT TIME ZONE ${sql.raw(`'${TIME_ZONE}'`)})::date, 'YYYY-MM-DD')`;

  const [totals, daily, pages, referrers, campaigns, devices, places, actions, forms] = await Promise.all([
    db.select({ views: count(), visitors: countDistinct(pageViews.visitorHash) }).from(pageViews).where(views),
    db
      .select({ day: localDay, views: count(), visitors: countDistinct(pageViews.visitorHash) })
      .from(pageViews)
      .where(views)
      .groupBy(localDay)
      .orderBy(localDay),
    db.select({ path: pageViews.path, views: count() }).from(pageViews).where(views).groupBy(pageViews.path).orderBy(desc(count())).limit(12),
    db
      .select({ host: pageViews.referrerHost, views: count() })
      .from(pageViews)
      .where(and(views, isNotNull(pageViews.referrerHost)))
      .groupBy(pageViews.referrerHost)
      .orderBy(desc(count()))
      .limit(10),
    db
      .select({ source: pageViews.utmSource, medium: pageViews.utmMedium, campaign: pageViews.utmCampaign, views: count() })
      .from(pageViews)
      .where(and(views, isNotNull(pageViews.utmSource)))
      .groupBy(pageViews.utmSource, pageViews.utmMedium, pageViews.utmCampaign)
      .orderBy(desc(count()))
      .limit(10),
    db.select({ device: pageViews.device, views: count() }).from(pageViews).where(views).groupBy(pageViews.device).orderBy(desc(count())),
    db
      .select({ country: pageViews.country, region: pageViews.region, visitors: countDistinct(pageViews.visitorHash) })
      .from(pageViews)
      .where(and(views, isNotNull(pageViews.country)))
      .groupBy(pageViews.country, pageViews.region)
      .orderBy(desc(countDistinct(pageViews.visitorHash)))
      .limit(10),
    db.select({ kind: pageViews.kind, n: count() }).from(pageViews).where(and(inRange, ne(pageViews.kind, "view"))).groupBy(pageViews.kind),
    db
      .select({ n: count() })
      .from(leads)
      .where(and(gte(leads.createdAt, since), eq(leads.suspectedSpam, false))),
  ]);

  return {
    days,
    views: totals[0]?.views ?? 0,
    visitors: totals[0]?.visitors ?? 0,
    daily,
    pages,
    referrers: referrers.map((r) => ({ host: r.host ?? "", views: r.views })),
    campaigns,
    devices,
    places,
    actions: Object.fromEntries(actions.map((a) => [a.kind, a.n])) as Partial<Record<TrackKind, number>>,
    formSubmissions: forms[0]?.n ?? 0,
  };
}
export type TrafficReport = Awaited<ReturnType<typeof trafficReport>>;
