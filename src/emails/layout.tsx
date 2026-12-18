import { Body, Container, Head, Hr, Html, Img, Preview, Section, Text } from "react-email";
import type { ReactNode } from "react";

export const brand = {
  slate: "#3D5864",
  night: "#22394A",
  sky: "#A7C5CD",
  sun: "#E7C442",
  snow: "#F5F8F9",
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.pomerelle.com";

export type EmailFooter = { name: string; street: string; city: string; region: string; postalCode: string; phone: string };

export const defaultFooter: EmailFooter = {
  name: "Pomerelle Mountain Resort",
  street: "961 E Howell Canyon Rd",
  city: "Albion",
  region: "ID",
  postalCode: "83311",
  phone: "(208) 673-5599",
};

export function EmailLayout({
  preview,
  children,
  footer = defaultFooter,
}: {
  preview: string;
  children: ReactNode;
  footer?: EmailFooter;
}) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: brand.snow, fontFamily: "Helvetica, Arial, sans-serif", color: brand.night, margin: 0 }}>
        <Container style={{ maxWidth: 560, margin: "0 auto", padding: "24px 16px" }}>
          <Section style={{ padding: "8px 0 16px" }}>
            <Img src={`${siteUrl}/logo-mark-64.png`} width="48" height="48" alt="Pomerelle Mountain Resort" />
          </Section>
          <Section style={{ backgroundColor: "#ffffff", borderRadius: 12, padding: "28px 24px", border: `1px solid ${brand.sky}` }}>
            {children}
          </Section>
          <Hr style={{ borderColor: brand.sky, margin: "24px 0 12px" }} />
          <Text style={{ fontSize: 12, lineHeight: "18px", color: brand.slate, margin: 0 }}>
            {footer.name}, {footer.street}, {footer.city}, {footer.region} {footer.postalCode}. {footer.phone}
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export const textStyle = { fontSize: 16, lineHeight: "24px", margin: "0 0 16px" } as const;
export const headingStyle = { fontSize: 22, lineHeight: "28px", fontWeight: 800, margin: "0 0 16px", color: brand.night } as const;
