/**
 * Every test file gets its own in-memory Postgres (PGlite) with the real
 * migrations applied, and a fake signed-in staff member it controls with
 * `signInAs`. Next.js request APIs are stubbed.
 */
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, vi } from "vitest";
import * as schema from "@/db/schema";
import { AuthError } from "@/lib/errors";
import { can, type Permission } from "@/lib/permissions";
import type { Staff } from "@/lib/session";

// Tests also run inside the Vercel production build, where VERCEL_ENV is "production"
// and a real Resend key may be set. Pin both so email is printed, never sent.
vi.stubEnv("VERCEL_ENV", "development");
vi.stubEnv("RESEND_API_KEY", "");

const state = vi.hoisted(() => ({
  db: null as unknown,
  client: null as unknown,
  staff: null as null | { id: string; name: string; email: string; role: "owner" | "admin" | "editor" },
  ip: "203.0.113.7",
  afterTasks: [] as Promise<unknown>[],
}));

vi.mock("@/db", async () => {
  const actual = await vi.importActual<typeof import("@/db/schema")>("@/db/schema");
  const handler: ProxyHandler<object> = {
    get(_t, prop) {
      const value = Reflect.get(state.db as object, prop);
      return typeof value === "function" ? value.bind(state.db) : value;
    },
  };
  const db = new Proxy({}, handler);
  return {
    db,
    schema: actual,
    rows: async (q: unknown) => ((await (state.db as { execute: (q: unknown) => Promise<{ rows: unknown[] }> }).execute(q)).rows),
    rowCount: async (q: unknown) => ((await (state.db as { execute: (q: unknown) => Promise<{ affectedRows?: number }> }).execute(q)).affectedRows ?? 0),
  };
});

// The real session module reads cookies; here the "signed-in" person is whoever signInAs set.
vi.mock("@/lib/session", () => {
  const requireStaff = async (): Promise<Staff> => {
    if (!state.staff) throw new AuthError("unauthenticated");
    return state.staff;
  };
  return {
    getStaff: async () => state.staff,
    requireStaff,
    requirePermission: async (permission: Permission) => {
      const staff = await requireStaff();
      if (!can(staff.role, permission)) throw new AuthError("forbidden");
      return staff;
    },
  };
});

vi.mock("next/cache", () => ({
  cacheLife: () => {},
  cacheTag: () => {},
  updateTag: () => {},
  revalidateTag: () => {},
}));

vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-real-ip": state.ip, "user-agent": "vitest" }),
  cookies: async () => ({ get: () => undefined, has: () => false }),
}));

vi.mock("next/server", async () => {
  const actual = await vi.importActual<typeof import("next/server")>("next/server");
  return {
    ...actual,
    after: (task: (() => unknown) | Promise<unknown>) => {
      state.afterTasks.push(Promise.resolve(typeof task === "function" ? task() : task));
    },
  };
});

vi.mock("botid/server", () => ({
  checkBotId: async () => ({ isBot: false, isHuman: true, isVerifiedBot: false, bypassed: true }),
}));

beforeAll(async () => {
  const client = new PGlite();
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: "./drizzle" });
  state.client = client;
  state.db = db;
});

afterAll(async () => {
  await flushAfter();
  await (state.client as PGlite | null)?.close();
});

export function signInAs(staff: typeof state.staff) {
  state.staff = staff;
}
export function setClientIp(ip: string) {
  state.ip = ip;
}
/** Waits for work handed to `after()` (emails) to finish. */
export async function flushAfter() {
  const tasks = state.afterTasks.splice(0);
  await Promise.allSettled(tasks);
}
export const testState = state;
