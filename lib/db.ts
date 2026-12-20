import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "../db/schema";

/**
 * Returns a Drizzle client bound to the D1 database (binding name: DB).
 * Server-side only: never import this file from a "use client" component.
 */
export function getDb() {
  const d1 = (env as unknown as { DB?: D1Database }).DB;
  if (!d1) {
    throw new Error("D1 binding `DB` is missing. Check cloudflare.config.ts.");
  }
  return drizzle(d1, { schema });
}

export type Db = ReturnType<typeof getDb>;
export { schema };
