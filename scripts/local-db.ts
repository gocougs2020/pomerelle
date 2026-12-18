/**
 * A zero-install local Postgres for development: PGlite (Postgres compiled to
 * WebAssembly) served over the normal Postgres protocol on localhost:5432.
 * Data is kept in .data/pglite between runs. Use any real Postgres instead by
 * pointing DATABASE_URL at it.
 */
import { mkdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

async function main() {
  const port = Number(process.env.PGLITE_PORT ?? 5432);
  // PGlite creates its own folder but not the parent, which a fresh clone doesn't have.
  mkdirSync(".data", { recursive: true });
  const db = await PGlite.create(".data/pglite");
  const server = new PGLiteSocketServer({ db, port, host: "127.0.0.1", maxConnections: 20 });
  await server.start();
  console.log(`Local Postgres (PGlite) on postgres://postgres:postgres@127.0.0.1:${port}/postgres`);

  const stop = async () => {
    await server.stop();
    await db.close();
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
