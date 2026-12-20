import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, schema } from "../../../../lib/db";
import { writeAudit } from "../../../../lib/auth";
import { hashClientIp } from "../../../../lib/security";
import { json, requireAdmin } from "../../../../lib/admin-api";

const updateSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["new", "read", "replied", "archived"]),
});
const deleteSchema = z.object({ id: z.number().int().positive() });

async function readJson(request: Request): Promise<unknown | null> {
  try {
    const raw = await request.text();
    if (raw.length > 1000) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Change the status of one contact message. Needs the view_submissions permission. */
export async function PATCH(request: Request) {
  try {
    const auth = await requireAdmin(request, "view_submissions");
    if ("error" in auth) return auth.error;

    const parsed = updateSchema.safeParse(await readJson(request));
    if (!parsed.success) return json({ ok: false, error: "Invalid request." }, 400);

    const db = getDb();
    const updated = await db
      .update(schema.contactSubmissions)
      .set({ status: parsed.data.status })
      .where(eq(schema.contactSubmissions.id, parsed.data.id))
      .returning({ id: schema.contactSubmissions.id });
    if (updated.length === 0) return json({ ok: false, error: "Message not found." }, 404);

    await writeAudit(db, {
      userId: auth.user.id,
      action: "submission_status_changed",
      entityType: "contact_submission",
      entityId: String(parsed.data.id),
      details: { status: parsed.data.status },
      ipHash: await hashClientIp(request),
    });
    return json({ ok: true });
  } catch (error) {
    console.error("update submission failed", error);
    return json({ ok: false, error: "Something went wrong." }, 500);
  }
}

/** Permanently delete one contact message. Needs the delete_submissions permission. */
export async function DELETE(request: Request) {
  try {
    const auth = await requireAdmin(request, "delete_submissions");
    if ("error" in auth) return auth.error;

    const parsed = deleteSchema.safeParse(await readJson(request));
    if (!parsed.success) return json({ ok: false, error: "Invalid request." }, 400);

    const db = getDb();
    const deleted = await db
      .delete(schema.contactSubmissions)
      .where(eq(schema.contactSubmissions.id, parsed.data.id))
      .returning({ id: schema.contactSubmissions.id });
    if (deleted.length === 0) return json({ ok: false, error: "Message not found." }, 404);

    await writeAudit(db, {
      userId: auth.user.id,
      action: "submission_deleted",
      entityType: "contact_submission",
      entityId: String(parsed.data.id),
      ipHash: await hashClientIp(request),
    });
    return json({ ok: true });
  } catch (error) {
    console.error("delete submission failed", error);
    return json({ ok: false, error: "Something went wrong." }, 500);
  }
}
