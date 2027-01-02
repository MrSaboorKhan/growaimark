import { and, eq, gt, sql } from "drizzle-orm";
import type { Db } from "../db";
import * as s from "../../db/schema";
import { tools, type ToolMeta } from "./registry";

/** Slugs the admin has switched off. If the database cannot be read, nothing is hidden. */
export async function getDisabledSlugs(db: Db): Promise<Set<string>> {
  try {
    const rows = await db.select({ slug: s.toolSettings.slug }).from(s.toolSettings).where(eq(s.toolSettings.enabled, false));
    return new Set(rows.map((r) => r.slug));
  } catch (error) {
    console.error("could not read tool settings", error);
    return new Set();
  }
}

export async function getEnabledTools(db: Db): Promise<ToolMeta[]> {
  const off = await getDisabledSlugs(db);
  return tools.filter((t) => !off.has(t.slug));
}

export async function recordToolUse(db: Db, slug: string, now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  await db
    .insert(s.toolUsage)
    .values({ slug, day, count: 1 })
    .onConflictDoUpdate({ target: [s.toolUsage.slug, s.toolUsage.day], set: { count: sql`${s.toolUsage.count} + 1` } });
}

export async function getUsageStats(db: Db, now = new Date()) {
  const since = new Date(now.getTime() - 30 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  const rows = await db
    .select({ slug: s.toolUsage.slug, total: sql<number>`sum(${s.toolUsage.count})`, last30: sql<number>`sum(case when ${s.toolUsage.day} > ${since} then ${s.toolUsage.count} else 0 end)` })
    .from(s.toolUsage)
    .groupBy(s.toolUsage.slug);
  return new Map(rows.map((r) => [r.slug, { total: Number(r.total), last30: Number(r.last30) }]));
}
