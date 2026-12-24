import { z } from "zod";
import { desc, eq, like, or } from "drizzle-orm";
import { getDb, schema } from "../../../../lib/db";
import { writeAudit } from "../../../../lib/auth";
import { hashClientIp } from "../../../../lib/security";
import { json, requireAdmin } from "../../../../lib/admin-api";
import { base64ToBytes, detectImageMime, MAX_IMAGE_BYTES } from "../../../../lib/media";

const uploadSchema = z.object({
  name: z.string().trim().max(200).default(""),
  data: z.string().min(100).max(1_450_000),
  width: z.number().int().min(1).max(20000),
  height: z.number().int().min(1).max(20000),
});

async function readJson(request: Request): Promise<unknown | null> {
  try {
    const raw = await request.text();
    if (raw.length > 1_500_000) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** List the latest uploaded images (without the image data itself). */
export async function GET(request: Request) {
  try {
    const auth = await requireAdmin(request, "manage_content");
    if ("error" in auth) return auth.error;
    const rows = await getDb()
      .select({
        id: schema.mediaFiles.id,
        sizeBytes: schema.mediaFiles.sizeBytes,
        width: schema.mediaFiles.width,
        height: schema.mediaFiles.height,
        originalName: schema.mediaFiles.originalName,
        createdAt: schema.mediaFiles.createdAt,
      })
      .from(schema.mediaFiles)
      .orderBy(desc(schema.mediaFiles.id))
      .limit(100);
    return json({ ok: true, items: rows.map((r) => ({ ...r, url: `/media/${r.id}` })) });
  } catch (error) {
    console.error("list media failed", error);
    return json({ ok: false, error: "Something went wrong." }, 500);
  }
}

/** Upload one (already compressed) image. */
export async function POST(request: Request) {
  try {
    const auth = await requireAdmin(request, "manage_content");
    if ("error" in auth) return auth.error;

    const parsed = uploadSchema.safeParse(await readJson(request));
    if (!parsed.success) return json({ ok: false, error: "Invalid image upload." }, 400);

    const bytes = base64ToBytes(parsed.data.data);
    if (!bytes) return json({ ok: false, error: "The image data is damaged." }, 400);
    if (bytes.length > MAX_IMAGE_BYTES) return json({ ok: false, error: "The image is too large. Please use a smaller picture." }, 413);
    const mime = detectImageMime(bytes);
    if (!mime) return json({ ok: false, error: "Only JPG, PNG and WebP images are allowed." }, 415);

    const db = getDb();
    const [row] = await db
      .insert(schema.mediaFiles)
      .values({
        mime,
        data: parsed.data.data,
        sizeBytes: bytes.length,
        width: parsed.data.width,
        height: parsed.data.height,
        originalName: parsed.data.name || null,
        uploadedBy: auth.user.id,
      })
      .returning({ id: schema.mediaFiles.id });

    await writeAudit(db, { userId: auth.user.id, action: "media_uploaded", entityType: "media", entityId: String(row.id), details: { bytes: bytes.length, mime }, ipHash: await hashClientIp(request) });
    return json({ ok: true, id: row.id, url: `/media/${row.id}` }, 201);
  } catch (error) {
    console.error("upload media failed", error);
    return json({ ok: false, error: "Something went wrong while uploading." }, 500);
  }
}

/** Delete an image, unless an article still uses it. */
export async function DELETE(request: Request) {
  try {
    const auth = await requireAdmin(request, "manage_content");
    if ("error" in auth) return auth.error;

    const parsed = z.object({ id: z.number().int().positive() }).safeParse(await readJson(request));
    if (!parsed.success) return json({ ok: false, error: "Invalid request." }, 400);

    const db = getDb();
    const url = `/media/${parsed.data.id}`;
    const usedBy = await db
      .select({ title: schema.blogPosts.title })
      .from(schema.blogPosts)
      .where(
        or(
          eq(schema.blogPosts.coverUrl, url),
          eq(schema.blogPosts.ogImageUrl, url),
          like(schema.blogPosts.contentMd, `%](${url})%`),
          like(schema.blogPosts.contentMd, `%](${url} %`),
        ),
      )
      .limit(3);
    if (usedBy.length > 0) {
      return json({ ok: false, error: `This image is used in: ${usedBy.map((p) => `"${p.title}"`).join(", ")}. Remove it from the article first.` }, 409);
    }

    const deleted = await db.delete(schema.mediaFiles).where(eq(schema.mediaFiles.id, parsed.data.id)).returning({ id: schema.mediaFiles.id });
    if (deleted.length === 0) return json({ ok: false, error: "Image not found." }, 404);
    await writeAudit(db, { userId: auth.user.id, action: "media_deleted", entityType: "media", entityId: String(parsed.data.id), ipHash: await hashClientIp(request) });
    return json({ ok: true });
  } catch (error) {
    console.error("delete media failed", error);
    return json({ ok: false, error: "Something went wrong." }, 500);
  }
}
