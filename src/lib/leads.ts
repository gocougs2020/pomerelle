import "server-only";
import { after } from "next/server";
import { and, count, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { leads } from "@/db/schema";
import LeadNotificationEmail, { type LeadEmailField } from "@/emails/lead-notification";
import LeadThankYouEmail from "@/emails/lead-thank-you";
import { logActivity } from "./activity";
import { toCsv } from "./csv";
import { sendEmail } from "./email";
import { fieldErrorsFrom } from "./errors";
import { HONEYPOT_FIELD, contactSchema, contactTopics, jobSchema } from "./lead-schema";
import { hitRateLimit } from "./rate-limit";
import { getClientIp } from "./request";
import { requirePermission } from "./session";
import { getBusiness, getNotify } from "./settings";
import { botVerdict, spamMode } from "./spam";
import { formatDateTime } from "./time";

export const leadKinds = ["contact", "group", "job"] as const;
export type LeadKind = (typeof leadKinds)[number];
export const leadKindLabels: Record<LeadKind, string> = { contact: "Contact form", group: "Group request", job: "Job application" };
export const leadStatuses = ["new", "contacted", "closed"] as const;
export type LeadStatus = (typeof leadStatuses)[number];
export const leadStatusLabels: Record<LeadStatus, string> = { new: "New", contacted: "Contacted", closed: "Closed" };

const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export type SubmitResult =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

type Prepared = { name: string; email: string; phone: string; message: string; details: Record<string, string>; fields: LeadEmailField[] };

function prepare(kind: "contact" | "job", input: Record<string, unknown>) {
  if (kind === "contact") {
    const parsed = contactSchema.safeParse(input);
    if (!parsed.success) return { ok: false as const, issues: parsed.error.issues };
    const d = parsed.data;
    const topicLabel = contactTopics.find((t) => t.value === d.topic)?.label ?? d.topic;
    const prepared: Prepared = {
      name: d.name,
      email: d.email,
      phone: d.phone,
      message: d.message,
      details: { topic: topicLabel },
      fields: [
        { label: "About", value: topicLabel },
        { label: "Email", value: d.email },
        ...(d.phone ? [{ label: "Phone", value: d.phone }] : []),
        { label: "Message", value: d.message },
      ],
    };
    return { ok: true as const, kind: (d.topic === "group" ? "group" : "contact") as LeadKind, prepared };
  }
  const parsed = jobSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, issues: parsed.error.issues };
  const d = parsed.data;
  const prepared: Prepared = {
    name: d.name,
    email: d.email,
    phone: d.phone,
    message: d.message,
    details: { role: d.role, ...(d.availability ? { availability: d.availability } : {}) },
    fields: [
      { label: "Interested in", value: d.role },
      ...(d.availability ? [{ label: "Availability", value: d.availability }] : []),
      { label: "Email", value: d.email },
      { label: "Phone", value: d.phone },
      { label: "About them", value: d.message },
    ],
  };
  return { ok: true as const, kind: "job" as LeadKind, prepared };
}

/**
 * Public form submission. Order matters: validate, drop honeypot hits, rate
 * limit, label (or block) by bot check, SAVE, and only then email. A failed
 * email never loses a lead; it shows in the admin with the error.
 */
export async function submitLead(form: "contact" | "job", input: Record<string, unknown>, page: string): Promise<SubmitResult> {
  // A person never sees the honeypot field. Pretend success so bots learn nothing.
  if (typeof input[HONEYPOT_FIELD] === "string" && input[HONEYPOT_FIELD].trim() !== "") return { ok: true };

  const result = prepare(form, input);
  if (!result.ok) {
    return { ok: false, message: "Check the highlighted fields and try again.", fieldErrors: fieldErrorsFrom(result.issues) };
  }
  const { prepared, kind } = result;

  const business = await getBusiness();
  const ip = await getClientIp();
  const limit = await hitRateLimit(`lead:ip:${ip}`, 5, 3600);
  if (!limit.ok) {
    return {
      ok: false,
      message: `You've sent several messages in the last hour, so this one didn't go through. Try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minutes, or call us at ${business.phone}.`,
    };
  }

  const verdict = await botVerdict();
  if (verdict.isBot && spamMode() === "block") {
    return { ok: false, message: `Our spam check stopped this message. If you're a person, call us at ${business.phone} or email ${business.email}.` };
  }

  const [row] = await db
    .insert(leads)
    .values({
      kind,
      name: prepared.name,
      email: prepared.email,
      phone: prepared.phone || null,
      message: prepared.message,
      details: prepared.details,
      page: page.slice(0, 300),
      source: form,
      suspectedSpam: verdict.isBot,
      spamSignals: verdict.signals,
    })
    .returning({ id: leads.id });

  after(() => notify(row.id, kind, prepared, verdict.isBot));
  return { ok: true };
}

async function withRetry(task: () => Promise<void>) {
  try {
    await task();
  } catch {
    await new Promise((r) => setTimeout(r, 1500));
    await task();
  }
}

async function notify(leadId: string, kind: LeadKind, p: Prepared, suspectedSpam: boolean) {
  const errors: string[] = [];
  const [notifySettings, business] = await Promise.all([getNotify(), getBusiness()]);

  try {
    await withRetry(() =>
      sendEmail({
        to: notifySettings.leadEmails,
        subject: `${suspectedSpam ? "[Suspected spam] " : ""}${leadKindLabels[kind]}: ${p.name}`,
        replyTo: p.email,
        idempotencyKey: `lead-notify-${leadId}`,
        react: LeadNotificationEmail({
          formName: leadKindLabels[kind],
          name: p.name,
          fields: p.fields,
          suspectedSpam,
          adminUrl: `${siteUrl()}/admin/leads/${leadId}`,
        }),
      }),
    );
  } catch (err) {
    errors.push(`Notification: ${String(err).slice(0, 300)}`);
  }

  // The automatic reply goes only to people who pass the bot check, and at
  // most 5 times a day to one address, so the form can't be used to spam someone.
  if (!suspectedSpam) {
    const cap = await hitRateLimit(`lead:reply:${p.email}`, 5, 86400);
    if (cap.ok) {
      try {
        await withRetry(() =>
          sendEmail({
            to: p.email,
            subject: kind === "job" ? "We got your application" : "We got your message",
            idempotencyKey: `lead-reply-${leadId}`,
            react: LeadThankYouEmail({
              name: p.name.split(/\s+/)[0],
              intro:
                kind === "job"
                  ? "Thanks for wanting to work at Pomerelle. We read every application and will reach out if it's a fit."
                  : "Thanks for reaching out. We read every message and usually reply within a day or two.",
              phone: business.phone,
              snowPhone: business.snowPhone,
            }),
          }),
        );
      } catch (err) {
        errors.push(`Reply to sender: ${String(err).slice(0, 300)}`);
      }
    }
  }

  await db
    .update(leads)
    .set({ emailed: !errors.some((e) => e.startsWith("Notification")), notifyError: errors.length ? errors.join("\n") : null })
    .where(eq(leads.id, leadId));
}

/* ───────────────────────────── Admin ───────────────────────────── */

export type LeadFilters = { kind?: LeadKind; status?: LeadStatus; spam?: "only" | "hide"; q?: string; page?: number };
export const LEADS_PER_PAGE = 25;

function whereFor(f: LeadFilters): SQL | undefined {
  const parts: SQL[] = [];
  if (f.kind) parts.push(eq(leads.kind, f.kind));
  if (f.status) parts.push(eq(leads.status, f.status));
  if (f.spam === "only") parts.push(eq(leads.suspectedSpam, true));
  if (f.spam === "hide") parts.push(eq(leads.suspectedSpam, false));
  if (f.q?.trim()) {
    const term = `%${f.q.trim().replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    parts.push(or(ilike(leads.name, term), ilike(leads.email, term), ilike(leads.message, term))!);
  }
  return parts.length ? and(...parts) : undefined;
}

export async function listLeads(filters: LeadFilters) {
  await requirePermission("leads:view");
  const page = Math.max(1, filters.page ?? 1);
  const where = whereFor(filters);
  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: leads.id,
        kind: leads.kind,
        name: leads.name,
        email: leads.email,
        message: leads.message,
        status: leads.status,
        suspectedSpam: leads.suspectedSpam,
        notifyError: leads.notifyError,
        createdAt: leads.createdAt,
      })
      .from(leads)
      .where(where)
      .orderBy(desc(leads.createdAt))
      .limit(LEADS_PER_PAGE)
      .offset((page - 1) * LEADS_PER_PAGE),
    db.select({ total: count() }).from(leads).where(where),
  ]);
  return { rows, total, page, pages: Math.max(1, Math.ceil(total / LEADS_PER_PAGE)) };
}

export async function countNewLeads() {
  await requirePermission("leads:view");
  const [{ n }] = await db
    .select({ n: count() })
    .from(leads)
    .where(and(eq(leads.status, "new"), eq(leads.suspectedSpam, false)));
  return n;
}

export async function getLead(id: string) {
  await requirePermission("leads:view");
  const [row] = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
  return row ?? null;
}

export async function updateLead(id: string, input: { status: LeadStatus; adminNotes: string; suspectedSpam: boolean }) {
  const staff = await requirePermission("leads:edit");
  const [row] = await db
    .update(leads)
    .set({ status: input.status, adminNotes: input.adminNotes.slice(0, 4000) || null, suspectedSpam: input.suspectedSpam })
    .where(eq(leads.id, id))
    .returning({ name: leads.name });
  if (!row) return false;
  await logActivity(staff, "lead.update", `Marked ${row.name}'s message ${leadStatusLabels[input.status].toLowerCase()}`);
  return true;
}

export async function deleteLead(id: string) {
  const staff = await requirePermission("leads:edit");
  const [row] = await db.delete(leads).where(eq(leads.id, id)).returning({ name: leads.name });
  if (row) await logActivity(staff, "lead.delete", `Deleted ${row.name}'s message`);
  return Boolean(row);
}

export async function exportLeadsCsv(filters: LeadFilters) {
  const staff = await requirePermission("leads:view");
  const rows = await db.select().from(leads).where(whereFor(filters)).orderBy(desc(leads.createdAt)).limit(10_000);
  await logActivity(staff, "lead.export", `Exported ${rows.length} messages to CSV`);
  return toCsv(
    ["Received", "Type", "Status", "Name", "Email", "Phone", "Message", "Details", "Suspected spam", "Notes"],
    rows.map((r) => [
      formatDateTime(r.createdAt),
      leadKindLabels[r.kind],
      leadStatusLabels[r.status],
      r.name,
      r.email,
      r.phone ?? "",
      r.message,
      Object.entries(r.details)
        .map(([k, v]) => `${k}: ${v}`)
        .join("; "),
      r.suspectedSpam ? "Yes" : "No",
      r.adminNotes ?? "",
    ]),
  );
}

/** For the dashboard: counts of the last 30 days. */
export async function leadSummary() {
  await requirePermission("leads:view");
  const rows = await db
    .select({ kind: leads.kind, n: count() })
    .from(leads)
    .where(and(sql`${leads.createdAt} > now() - interval '30 days'`, eq(leads.suspectedSpam, false)))
    .groupBy(leads.kind);
  return rows;
}
