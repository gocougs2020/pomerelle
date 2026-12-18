import "server-only";
import type { ReactElement } from "react";
import { Resend } from "resend";

let client: Resend | null = null;

/** Removes line breaks from anything that goes into a header (subject, name, address). */
export const headerSafe = (value: string) => value.replace(/[\r\n]+/g, " ").trim();

export type SendEmailInput = {
  to: string | string[];
  subject: string;
  react: ReactElement;
  replyTo?: string;
  /** Prevents a retry from delivering twice. */
  idempotencyKey?: string;
};

/**
 * Sends through Resend with the sending-only key. Locally, with no key set,
 * the email is printed to the terminal instead (sign-in codes included).
 */
export async function sendEmail({ to, subject, react, replyTo, idempotencyKey }: SendEmailInput): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "Pomerelle Mountain Resort <hello@pomerelle.com>";
  if (!key) {
    if (process.env.NODE_ENV === "production" && process.env.VERCEL_ENV === "production") {
      throw new Error("RESEND_API_KEY is not set");
    }
    const { render } = await import("@react-email/render");
    const text = await render(react, { plainText: true });
    console.info(`\n──── email (not sent: no RESEND_API_KEY) ────\nTo: ${[to].flat().join(", ")}\nSubject: ${headerSafe(subject)}\n\n${text}\n────────────────────────────────────────────\n`);
    return;
  }
  client ??= new Resend(key);
  const { error } = await client.emails.send(
    {
      from,
      to,
      subject: headerSafe(subject),
      react,
      replyTo: replyTo ? headerSafe(replyTo) : undefined,
    },
    idempotencyKey ? { idempotencyKey } : undefined,
  );
  if (error) throw new Error(`Resend: ${error.name}: ${error.message}`);
}
