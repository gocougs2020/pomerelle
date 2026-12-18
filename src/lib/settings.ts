import "server-only";
import { eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { appSettings } from "@/db/schema";
import { logActivity } from "@/lib/activity";
import { requirePermission } from "@/lib/session";
import { businessSchema, operationsSchema, notifySchema, type Business, type Operations, type Notify } from "@/lib/settings-schema";

export type { Business, Operations, Notify };

/**
 * The defaults are what the old pomerelle.com showed in December 2026, so the
 * site is correct before anyone opens Settings.
 */
export const defaults = {
  business: {
    name: "Pomerelle Mountain Resort",
    phone: "(208) 673-5599",
    snowPhone: "(208) 673-5555",
    email: "info@pomerelle.com",
    street: "961 E Howell Canyon Rd",
    city: "Albion",
    region: "ID",
    postalCode: "83311",
    facebookUrl: "https://www.facebook.com/pomerellemountain",
    instagramUrl: "",
    estoreUrl: "https://estore.pomerelle.com",
  } satisfies Business,
  operations: {
    dayHours: "9 am to 4 pm, every day",
    nightHours: "4 pm to 9 pm, Tuesday through Saturday",
    scheduleNote: "Night skiing starts Saturday, December 26.",
    powderDayInches: 6,
  } satisfies Operations,
  notify: {
    leadEmails: (process.env.LEAD_NOTIFY_EMAIL ?? "info@pomerelle.com").split(",").map((s) => s.trim()).filter(Boolean),
  } satisfies Notify,
};

const registry = {
  business: { schema: businessSchema, permission: "settings:edit" },
  operations: { schema: operationsSchema, permission: "conditions:edit" },
  notify: { schema: notifySchema, permission: "settings:edit" },
} as const;

type Key = keyof typeof registry;
type Value<K extends Key> = z.infer<(typeof registry)[K]["schema"]>;

/** Reads a setting; never throws, falls back to the default if missing or invalid. */
async function readSetting<K extends Key>(key: K): Promise<Value<K>> {
  try {
    const [row] = await db.select({ value: appSettings.value }).from(appSettings).where(eq(appSettings.key, key));
    if (!row) return defaults[key] as Value<K>;
    const parsed = registry[key].schema.safeParse({ ...defaults[key], ...(row.value as object) });
    return (parsed.success ? parsed.data : defaults[key]) as Value<K>;
  } catch (err) {
    console.error(`settings: falling back to default for ${key}`, err);
    return defaults[key] as Value<K>;
  }
}

export async function getBusiness(): Promise<Business> {
  "use cache";
  cacheLife("max");
  cacheTag("settings");
  return readSetting("business");
}

export async function getOperations(): Promise<Operations> {
  "use cache";
  cacheLife("max");
  cacheTag("settings");
  return readSetting("operations");
}

/** Not cached: read when a form notification is sent. */
export async function getNotify(): Promise<Notify> {
  return readSetting("notify");
}

export async function getSettingForAdmin<K extends Key>(key: K): Promise<Value<K>> {
  await requirePermission(registry[key].permission);
  return readSetting(key);
}

export async function saveSetting<K extends Key>(key: K, input: unknown) {
  const staff = await requirePermission(registry[key].permission);
  const parsed = registry[key].schema.safeParse(input);
  if (!parsed.success) return { ok: false as const, issues: parsed.error.issues };
  await db
    .insert(appSettings)
    .values({ key, value: parsed.data })
    .onConflictDoUpdate({ target: appSettings.key, set: { value: parsed.data, updatedAt: sql`now()` } });
  await logActivity(staff, "settings.save", `Updated ${key} settings`);
  updateTag("settings");
  return { ok: true as const, data: parsed.data as Value<K> };
}
