/**
 * Applies pending migrations. Runs in the Vercel production build (see
 * scripts/vercel-build.sh) and locally with `pnpm db:migrate`.
 *
 * Takes a Postgres advisory lock so overlapping deployments can't migrate at
 * the same time; the second one waits for the first and then finds nothing to do.
 */
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

config({ path: ".env.local" });

const LOCK_ID = 7_316_402; // any constant; identifies this app's migration lock

async function main() {
  // Migrations use a direct (unpooled) connection.
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    await client.query("SELECT pg_advisory_lock($1)", [LOCK_ID]);
    await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
    console.log("Migrations applied.");
  } finally {
    await client.query("SELECT pg_advisory_unlock($1)", [LOCK_ID]).catch(() => {});
    await client.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
