"use client";

import { LeadForm } from "@/components/site/lead-form";
import { jobSchema } from "@/lib/lead-schema";
import { sendJobApplication } from "./actions";

export function JobForm({ phone }: { phone: string }) {
  return (
    <LeadForm
      id="jobs"
      schema={jobSchema}
      action={sendJobApplication}
      submitLabel="Send application"
      pendingLabel="Sending…"
      successTitle="Application sent."
      successBody="Thanks for wanting to work at Pomerelle. We read every application and will reach out if it's a fit."
      fallback={`Your application didn't send because the connection dropped. Everything you typed is still here, so try again, or call us at ${phone}.`}
      fields={[
        { name: "name", label: "Your name", kind: "text", autoComplete: "name", required: true, half: true },
        { name: "email", label: "Email", kind: "email", autoComplete: "email", required: true, half: true },
        { name: "phone", label: "Phone", kind: "tel", autoComplete: "tel", required: true, half: true },
        {
          name: "role",
          label: "The work you're after",
          kind: "text",
          hint: "For example: lifts, rentals, ski school, the grill, or the ticket office.",
          required: true,
        },
        { name: "availability", label: "When you can work", kind: "text", hint: "Your start date, and the days or shifts that suit you." },
        {
          name: "message",
          label: "About you",
          kind: "textarea",
          hint: "Past jobs, time on skis or a board, any certifications. You can paste a link to your resume here too.",
          required: true,
        },
      ]}
    />
  );
}
