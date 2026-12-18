import type { MetadataRoute } from "next";
import { getEventSitemapEntries } from "@/lib/events";
import { getPostSitemapEntries } from "@/lib/posts";
import { staticPaths } from "@/lib/site-paths";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [events, posts] = await Promise.all([getEventSitemapEntries(), getPostSitemapEntries()]);
  return [
    ...staticPaths.map((path) => ({
      url: `${siteUrl}${path === "/" ? "" : path}`,
      changeFrequency: path === "/" || path === "/conditions" ? ("daily" as const) : ("weekly" as const),
      priority: path === "/" ? 1 : path === "/conditions" ? 0.9 : 0.7,
    })),
    ...events.map((e) => ({ url: `${siteUrl}/events/${e.slug}`, lastModified: e.updatedAt, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...posts.map((p) => ({ url: `${siteUrl}/news/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
