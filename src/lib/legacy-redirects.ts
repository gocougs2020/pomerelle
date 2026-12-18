/**
 * The URL map from the old Wix site (pomerelle.com, crawled December 2026).
 * Pages whose URL is unchanged (/conditions, /tickets, /lessons, …) need no entry.
 *
 * Intentionally NOT redirected (they return a real 404):
 *   /summer — the old page had no content.
 */
export const legacyRedirects: { from: string; to: string }[] = [
  { from: "/home-booking", to: "/" },
  { from: "/reload", to: "/tickets" },
  { from: "/reload2", to: "/tickets" },
  { from: "/packages", to: "/tickets#ticket-packs" },
  { from: "/indy-pass", to: "/tickets#indy-pass" },
  { from: "/protectionplan", to: "/season-passes#pass-protection" },
  { from: "/private-lessons", to: "/lessons#private-lessons" },
  { from: "/group-lessons", to: "/lessons#group-lessons" },
  { from: "/lesson-packages", to: "/lessons#ladies-day" },
  { from: "/copy-of-lesson-packages", to: "/lessons#ladies-day" },
  { from: "/instructors", to: "/lessons#instructors" },
  { from: "/news-events", to: "/events" },
  { from: "/plan-ahead", to: "/plan-your-visit" },
  { from: "/blog", to: "/news" },
  { from: "/post/:slug", to: "/news/:slug" },
];
