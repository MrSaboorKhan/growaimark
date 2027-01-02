import { z } from "zod";
import { getDb, schema } from "../../../../lib/db";
import { writeAudit } from "../../../../lib/auth";
import { hashClientIp } from "../../../../lib/security";
import { json, requireAdmin } from "../../../../lib/admin-api";
import { getTool } from "../../../../lib/tools/registry";

/** Switch a tool on or off. */
export async function PATCH(request: Request) {
  try {
    const auth = await requireAdmin(request, "manage_content");
    if ("error" in auth) return auth.error;

    let body: unknown;
    try { body = JSON.parse(await request.text()); } catch { return json({ ok: false, error: "Invalid request." }, 400); }
    const parsed = z.object({ slug: z.string().max(60), enabled: z.boolean() }).safeParse(body);
    if (!parsed.success || !getTool(parsed.data.slug)) return json({ ok: false, error: "Unknown tool." }, 400);

    const db = getDb();
    const now = Math.floor(Date.now() / 1000);
    await db
      .insert(schema.toolSettings)
      .values({ slug: parsed.data.slug, enabled: parsed.data.enabled, updatedAt: now })
      .onConflictDoUpdate({ target: schema.toolSettings.slug, set: { enabled: parsed.data.enabled, updatedAt: now } });
    await writeAudit(db, { userId: auth.user.id, action: parsed.data.enabled ? "tool_enabled" : "tool_disabled", entityType: "tool", entityId: parsed.data.slug, ipHash: await hashClientIp(request) });
    return json({ ok: true });
  } catch (error) {
    console.error("update tool failed", error);
    return json({ ok: false, error: "Something went wrong." }, 500);
  }
}
