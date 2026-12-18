import { Button, Text } from "react-email";
import { EmailLayout, brand, headingStyle, textStyle } from "./layout";

export default function StaffInviteEmail({
  name = "Sam",
  invitedBy = "Pat",
  roleName = "Editor",
  signInUrl = "https://www.pomerelle.com/admin/sign-in",
}: {
  name: string;
  invitedBy: string;
  roleName: string;
  signInUrl: string;
}) {
  return (
    <EmailLayout preview={`${invitedBy} added you to the Pomerelle website admin`}>
      <Text style={headingStyle}>You&apos;re on the Pomerelle website team</Text>
      <Text style={textStyle}>
        Hi {name}, {invitedBy} added you to the Pomerelle website admin as {roleName === "Admin" || roleName === "Owner" ? "an" : "a"} {roleName}.
        You can post snow reports, events, and news from your phone or computer.
      </Text>
      <Text style={textStyle}>There&apos;s no password. Enter this email address on the sign-in page and we&apos;ll email you a code.</Text>
      <Button
        href={signInUrl}
        style={{ backgroundColor: brand.sun, color: brand.night, fontWeight: 700, padding: "12px 20px", borderRadius: 999, fontSize: 16 }}
      >
        Sign in to the admin
      </Button>
    </EmailLayout>
  );
}
