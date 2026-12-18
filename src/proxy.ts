import { NextResponse, type NextRequest } from "next/server";
import { POSTS_PER_PAGE } from "@/lib/news-paging";
import { findAdminRedirect, newsPageExists, resolveSlug } from "@/lib/route-lookup";

/**
 * Runs before pages, only on the paths the matcher lets through:
 *   /admin/**            a strict, per-request Content Security Policy
 *   /news/x, /events/x   a real 404 for unknown slugs, and a 308 for renamed ones
 *   any other unknown    redirects an Admin added in Admin > Redirects
 * Fixed public pages, files, and /api never reach it, so they stay cached at
 * the edge with no function call.
 *
 * Why here: with Cache Components a page streams before notFound() can set
 * the status, so a missing post would answer 200. Deciding here keeps 404s real.
 */

const NOT_FOUND = "/__not-found";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function adminCsp(nonce: string) {
  const dev = process.env.NODE_ENV === "development";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    // Inline style attributes (editor, progress bars) need this; styles can't run code.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data: https://*.public.blob.vercel-storage.com",
    "font-src 'self'",
    `connect-src 'self'${dev ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(dev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

function notFound(request: NextRequest) {
  return NextResponse.rewrite(new URL(NOT_FOUND, request.url), { status: 404 });
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
    const csp = adminCsp(nonce);
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-nonce", nonce);
    requestHeaders.set("Content-Security-Policy", csp);
    const response = NextResponse.next({ request: { headers: requestHeaders } });
    response.headers.set("Content-Security-Policy", csp);
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  // News list pages: /news/page/2 and up, only while there are posts to show.
  const listPage = /^\/news\/page\/([^/]+)\/?$/.exec(pathname);
  if (listPage) {
    const n = listPage[1];
    if (!/^[1-9]\d{0,3}$/.test(n) || Number(n) < 2) return notFound(request);
    try {
      return (await newsPageExists(Number(n), POSTS_PER_PAGE)) ? NextResponse.next() : notFound(request);
    } catch (err) {
      console.error("proxy: news page lookup failed", err);
      return NextResponse.next();
    }
  }

  const detail = /^\/(news|events)\/([^/]+)\/?$/.exec(pathname);
  if (detail) {
    const collection = detail[1] as "news" | "events";
    const slug = decodeURIComponent(detail[2]);
    if (!slugPattern.test(slug)) return notFound(request);
    try {
      const outcome = await resolveSlug(collection, slug);
      if (outcome.kind === "ok") return NextResponse.next();
      if (outcome.kind === "moved") {
        const url = request.nextUrl.clone();
        url.pathname = `/${collection}/${outcome.slug}`;
        return NextResponse.redirect(url, 308);
      }
      return notFound(request);
    } catch (err) {
      // If the database is unreachable, let the page try (it has its own fallback).
      console.error("proxy: slug lookup failed", err);
      return NextResponse.next();
    }
  }

  try {
    const match = await findAdminRedirect(pathname);
    if (match) {
      const target = match.destination.startsWith("/") ? new URL(match.destination, request.url) : new URL(match.destination);
      return NextResponse.redirect(target, match.permanent ? 308 : 307);
    }
  } catch (err) {
    console.error("proxy: redirect lookup failed", err);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    "/news/:slug",
    "/news/page/:n",
    "/events/:slug",
    // Everything else that isn't a known page, an API route, or a file with an extension.
    {
      source:
        "/((?!_next/|api/|admin|news(?:/|$)|events(?:/|$)|conditions$|trail-map$|terrain-parks$|the-mountain$|tickets$|season-passes$|lessons$|school-groups$|rentals$|plan-your-visit$|contact$|jobs$|privacy$|sitemap\\.xml$|robots\\.txt$|manifest\\.webmanifest$|.*\\.[a-z0-9]+$).+)",
      missing: [{ type: "header", key: "next-router-prefetch" }],
    },
  ],
};
