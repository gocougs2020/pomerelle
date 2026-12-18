import { Button, Section, Text } from "react-email";
import { EmailLayout, brand, headingStyle, textStyle } from "./layout";

export type LeadEmailField = { label: string; value: string };

export default function LeadNotificationEmail({
  formName = "Contact form",
  name = "Jordan Lee",
  fields = [{ label: "Message", value: "Do you rent snowshoes?" }],
  suspectedSpam = false,
  spamNote = "",
  adminUrl = "https://www.pomerelle.com/admin/leads",
}: {
  formName: string;
  name: string;
  fields: LeadEmailField[];
  suspectedSpam: boolean;
  spamNote?: string;
  adminUrl: string;
}) {
  return (
    <EmailLayout preview={`${formName}: ${name}`}>
      {suspectedSpam ? (
        <Text style={{ ...textStyle, backgroundColor: "#FFF4CC", padding: "8px 12px", borderRadius: 6 }}>
          Suspected spam. Our bot check flagged this one, but it may be a real person. Reply if it looks genuine.
        </Text>
      ) : null}
      <Text style={headingStyle}>New message from {name}</Text>
      <Section>
        {fields.map((f) => (
          <Text key={f.label} style={{ ...textStyle, whiteSpace: "pre-wrap" }}>
            <strong style={{ color: brand.slate }}>{f.label}</strong>
            <br />
            {f.value}
          </Text>
        ))}
      </Section>
      <Button href={adminUrl} style={{ backgroundColor: brand.night, color: "#fff", padding: "10px 18px", borderRadius: 999, fontSize: 15 }}>
        Open in the admin
      </Button>
      {spamNote ? <Text style={{ fontSize: 12, color: brand.slate, marginTop: 16 }}>{spamNote}</Text> : null}
    </EmailLayout>
  );
}
