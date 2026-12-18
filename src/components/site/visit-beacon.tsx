"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Anonymous visit counting: one small request per page view to this site's
 * own /api/track, after the page has loaded. No cookie, no local storage,
 * nothing sent anywhere else. Also counts taps on phone numbers, store
 * links, and directions, so the admin can see what visits lead to.
 */
function send(body: Record<string, string>) {
  const data = JSON.stringify(body);
  if (navigator.sendBeacon?.(new URL("/api/track", location.href), new Blob([data], { type: "application/json" }))) return;
  void fetch("/api/track", { method: "POST", body: data, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
}

export function VisitBeacon() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const body: Record<string, string> = { k: "view", p: pathname };
    if (first.current && document.referrer) body.r = document.referrer;
    for (const [key, short] of [["utm_source", "us"], ["utm_medium", "um"], ["utm_campaign", "uc"]] as const) {
      const v = params.get(key);
      if (v) body[short] = v;
    }
    first.current = false;
    const id = window.setTimeout(() => send(body), 300);
    return () => window.clearTimeout(id);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      const kind = href.startsWith("tel:")
        ? "call"
        : href.includes("estore.pomerelle.com")
          ? "buy"
          : /google\.[a-z.]+\/maps|maps\.apple\.com/.test(href)
            ? "directions"
            : null;
      if (kind) send({ k: kind, p: location.pathname });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
