"use client";

import { LeadForm } from "@/components/site/lead-form";
import { contactSchema, contactTopics } from "@/lib/lead-schema";
import { sendContactMessage } from "./actions";

export function ContactForm({ phone }: { phone: string }) {
  return (
    <LeadForm
      id="contact"
      schema={contactSchema}
      action={sendContactMessage}
      submitLabel="Send message"
      pendingLabel="Sending…"
      successTitle="Message sent."
      successBody="Thanks for writing. Someone from the office will reply to the email address you gave."
      fallback={`Your message didn't send because the connection dropped. Everything you typed is still here, so try again, or call us at ${phone}.`}
      fields={[
        { name: "name", label: "Your name", kind: "text", autoComplete: "name", required: true, half: true },
        { name: "email", label: "Email", kind: "email", autoComplete: "email", required: true, half: true },
        { name: "phone", label: "Phone", kind: "tel", autoComplete: "tel", half: true },
        { name: "topic", label: "What's this about?", kind: "choice", options: contactTopics, required: true },
        { name: "message", label: "Message", kind: "textarea", required: true },
      ]}
    />
  );
}
