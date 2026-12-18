import "server-only";
import { Pool as NeonPool, neonConfig } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-serverless";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import type { SQL } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import pg from "pg";
import ws from "ws";
import * as schema from "./schema";

export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

const isLocal = (url: string) => /@(localhost|127\.0\.0\.1)(:\d+)?\//.test(url);

function createDb(): Database {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. For local development run `pnpm db:local` and copy .env.example to .env.local.",
    );
  }
  // A local Postgres (or `pnpm db:local`, a PGlite server) speaks plain TCP.
  if (isLocal(url)) {
    return drizzlePg(new pg.Pool({ connectionString: url, max: 5 }), { schema }) as unknown as Database;
  }
  // Neon: pooled connection over WebSockets, which supports interactive transactions.
  neonConfig.webSocketConstructor = ws;
  return drizzleNeon(new NeonPool({ connectionString: url }), { schema }) as unknown as Database;
}

// One client per server instance, shared across bundles (proxy, routes, pages).
const globalForDb = globalThis as unknown as { __pomerelleDb?: Database };

export const db: Database = new Proxy({} as Database, {
  get(_target, prop) {
    globalForDb.__pomerelleDb ??= createDb();
    const value = Reflect.get(globalForDb.__pomerelleDb, prop);
    return typeof value === "function" ? value.bind(globalForDb.__pomerelleDb) : value;
  },
});

export { schema };

/** Runs raw SQL and returns its rows, typed. Works with both drivers. */
export async function rows<T>(query: SQL): Promise<T[]> {
  const result = (await db.execute(query)) as unknown as { rows: T[] };
  return result.rows;
}

/** Runs raw SQL and returns how many rows it changed. */
export async function rowCount(query: SQL): Promise<number> {
  const result = (await db.execute(query)) as unknown as { rowCount: number | null };
  return result.rowCount ?? 0;
}
