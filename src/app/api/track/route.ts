import { after, type NextRequest } from "next/server";
import { z } from "zod";
import { isBotUserAgent, recordView, trackKinds } from "@/lib/analytics";
import { hitRateLimit } from "@/lib/rate-limit";

const bodySchema = z.object({
  k: z.enum(trackKinds).default("view"),
  p: z.string().startsWith("/").max(300),
  r: z.string().max(500).optional(),
  us: z.string().max(120).optional(),
  um: z.string().max(120).optional(),
  uc: z.string().max(120).optional(),
});

const ok = () => new Response(null, { status: 204 });

/** The anonymous page-view beacon. Always answers 204 and never sets a cookie. */
export async function POST(request: NextRequest) {
  const ua = request.headers.get("user-agent") ?? "";
  if (isBotUserAgent(ua)) return ok();
  // Staff browsing their own site while signed in aren't counted.
  if (request.cookies.has("better-auth.session_token") || request.cookies.has("__Secure-better-auth.session_token")) return ok();
  // Only count beacons from this site's own pages.
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.nextUrl.host) return ok();

  let body: z.infer<typeof bodySchema>;
  try {
    body = bodySchema.parse(JSON.parse(await request.text()));
  } catch {
    return ok();
  }
  if (body.p.startsWith("/admin")) return ok();

  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "0.0.0.0";
  after(async () => {
    try {
      const limit = await hitRateLimit(`track:${ip}`, 300, 3600);
      if (!limit.ok) return;
      await recordView({
        kind: body.k,
        path: body.p,
        referrer: body.r ?? null,
        utm: { source: body.us, medium: body.um, campaign: body.uc },
        ip,
        userAgent: ua,
        host: request.nextUrl.host,
        country: request.headers.get("x-vercel-ip-country"),
        region: request.headers.get("x-vercel-ip-country-region"),
      });
    } catch (err) {
      console.error("track: record failed", err);
    }
  });
  return ok();
}
