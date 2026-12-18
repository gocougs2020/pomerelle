import { Text } from "react-email";
import { EmailLayout, type EmailFooter, headingStyle, textStyle } from "./layout";

export default function LeadThankYouEmail({
  name = "Jordan",
  intro = "Thanks for reaching out. We read every message and usually reply within a day or two.",
  phone = "(208) 673-5599",
  snowPhone = "(208) 673-5555",
  footer,
}: {
  name: string;
  intro: string;
  phone?: string;
  snowPhone?: string;
  footer?: EmailFooter;
}) {
  return (
    <EmailLayout preview="We got your message" footer={footer}>
      <Text style={headingStyle}>We got your message, {name}</Text>
      <Text style={textStyle}>{intro}</Text>
      <Text style={textStyle}>
        For anything about today on the mountain, the snow report line is {snowPhone} and the ticket office is {phone}.
      </Text>
      <Text style={textStyle}>See you on the mountain.</Text>
    </EmailLayout>
  );
}
