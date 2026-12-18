"use server";

import { submitLead, type SubmitResult } from "@/lib/leads";

/** Public. submitLead validates with Zod, rate limits, and runs the bot check. */
export async function sendContactMessage(input: unknown): Promise<SubmitResult> {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false, message: "Check the form and try again." };
  return submitLead("contact", input as Record<string, unknown>, "/contact");
}
