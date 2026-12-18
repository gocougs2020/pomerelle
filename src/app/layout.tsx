import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Pomerelle Mountain Resort | Skiing and snowboarding in southern Idaho",
    template: "%s | Pomerelle Mountain Resort",
  },
  description:
    "A family-owned ski and snowboard mountain in the Albion Mountains of southern Idaho. Deep snow, night skiing Tuesday through Saturday, lessons for every age, and no blackout dates.",
  applicationName: "Pomerelle",
  openGraph: { type: "website", siteName: "Pomerelle Mountain Resort", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#22394a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
