import { z } from "zod";
import { getDb } from "../../../../lib/db";
import { isSameOrigin } from "../../../../lib/security";
import { getTool } from "../../../../lib/tools/registry";
import { getDisabledSlugs, recordToolUse } from "../../../../lib/tools/data";

const NOT_A_PERSON = /bot|crawl|spider|slurp|preview|headless|lighthouse|curl|wget|python-requests/i;

/** Counts one use of a tool. Stores only "tool + day + number", never an IP address or any text the visitor typed. */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  try {
    if (!isSameOrigin(request)) return new Response(null, { status: 403 });
    const ua = request.headers.get("user-agent") ?? "";
    if (!ua || NOT_A_PERSON.test(ua)) return done;

    const raw = await request.text();
    if (raw.length > 200) return new Response(null, { status: 413 });
    let body: unknown;
    try { body = JSON.parse(raw); } catch { return new Response(null, { status: 400 }); }
    const parsed = z.object({ slug: z.string().max(60) }).safeParse(body);
    if (!parsed.success || !getTool(parsed.data.slug)) return new Response(null, { status: 400 });

    const db = getDb();
    if ((await getDisabledSlugs(db)).has(parsed.data.slug)) return done;
    await recordToolUse(db, parsed.data.slug);
    return done;
  } catch (error) {
    console.error("tool usage not recorded", error);
    return done; // never show an error to a visitor for a counter
  }
}
