import { SpeedInsights } from "@vercel/speed-insights/next";
import { AlertBanner } from "@/components/site/alert-banner";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { VisitBeacon } from "@/components/site/visit-beacon";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <AlertBanner />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter />
      <VisitBeacon />
      <SpeedInsights />
    </>
  );
}
