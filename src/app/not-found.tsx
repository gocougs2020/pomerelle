import type { Metadata } from "next";
import { AlertBanner } from "@/components/site/alert-banner";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { NotFoundContent } from "@/components/site/not-found-content";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** Any URL that matches no page, including the proxy's 404 rewrites. Same frame as the public site. */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <AlertBanner />
      <main id="main" tabIndex={-1} className="outline-none">
        <NotFoundContent />
      </main>
      <SiteFooter />
    </>
  );
}
