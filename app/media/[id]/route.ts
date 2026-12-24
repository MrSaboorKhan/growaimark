import { eq } from "drizzle-orm";
import { getDb, schema } from "../../../lib/db";
import { base64ToBytes } from "../../../lib/media";

// Serves an uploaded image. The file never changes for a given id, so browsers may keep it for a year.
export async function GET(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!/^\d{1,9}$/.test(id)) return new Response("Not found", { status: 404 });

  const [row] = await getDb()
    .select({ mime: schema.mediaFiles.mime, data: schema.mediaFiles.data })
    .from(schema.mediaFiles)
    .where(eq(schema.mediaFiles.id, Number(id)))
    .limit(1);
  const bytes = row ? base64ToBytes(row.data) : null;
  if (!row || !bytes) return new Response("Not found", { status: 404 });

  return new Response(bytes as unknown as BodyInit, {
    headers: {
      "Content-Type": row.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
