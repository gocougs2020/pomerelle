import { eq } from "drizzle-orm";
import { describe, expect, it, vi } from "vitest";
import { db } from "@/db";
import { leads, rateLimitBuckets } from "@/db/schema";
import { flushAfter, setClientIp } from "./setup";

vi.spyOn(console, "info").mockImplementation(() => {});
const { submitLead } = await import("@/lib/leads");
const { HONEYPOT_FIELD } = await import("@/lib/lead-schema");

const good = { name: "Jordan Lee", email: "jordan@example.com", phone: "", topic: "lessons", message: "Do you offer lessons for a 5-year-old?" };

describe("public contact form", () => {
  it("saves a valid message before emailing, and records the send", async () => {
    setClientIp("198.51.100.1");
    const result = await submitLead("contact", good, "/contact");
    expect(result.ok).toBe(true);
    await flushAfter();
    const [row] = await db.select().from(leads).where(eq(leads.email, "jordan@example.com"));
    expect(row).toMatchObject({ kind: "contact", name: "Jordan Lee", suspectedSpam: false, emailed: true, notifyError: null });
    expect(row.details).toEqual({ topic: "Lessons" });
  });

  it("never stores the sender's internet address in the rate-limit table", async () => {
    setClientIp("198.51.100.77");
    await submitLead("contact", { ...good, email: "privacy@example.com" }, "/contact");
    await flushAfter();
    const keys = (await db.select({ key: rateLimitBuckets.key }).from(rateLimitBuckets)).map((r) => r.key);
    expect(keys.length).toBeGreaterThan(0);
    expect(keys.join(" ")).not.toMatch(/198\.51\.100\.77|privacy@example\.com/);
  });

  it("files group-trip questions as group requests", async () => {
    setClientIp("198.51.100.2");
    await submitLead("contact", { ...good, email: "coach@example.com", topic: "group" }, "/contact");
    const [row] = await db.select().from(leads).where(eq(leads.email, "coach@example.com"));
    expect(row.kind).toBe("group");
  });

  it("quietly drops honeypot hits", async () => {
    setClientIp("198.51.100.3");
    const result = await submitLead("contact", { ...good, email: "bot@example.com", [HONEYPOT_FIELD]: "http://spam.example" }, "/contact");
    expect(result.ok).toBe(true);
    expect(await db.select().from(leads).where(eq(leads.email, "bot@example.com"))).toHaveLength(0);
  });

  it("explains each invalid field", async () => {
    setClientIp("198.51.100.4");
    const result = await submitLead("contact", { name: "", email: "nope", topic: "", message: "" }, "/contact");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.fieldErrors ?? {}).sort()).toEqual(["email", "message", "name", "topic"]);
  });

  it("allows 5 messages an hour from one address, then says how to reach us", async () => {
    setClientIp("198.51.100.9");
    for (let i = 0; i < 5; i++) {
      expect((await submitLead("contact", { ...good, email: `r${i}@example.com` }, "/contact")).ok).toBe(true);
    }
    const sixth = await submitLead("contact", { ...good, email: "r6@example.com" }, "/contact");
    expect(sixth.ok).toBe(false);
    if (!sixth.ok) expect(sixth.message).toMatch(/\(208\) 673-5599/);
  });
});
