import { z } from "zod";
import { and, eq, ne } from "drizzle-orm";
import { getDb, schema } from "../../../../lib/db";
import type { Db } from "../../../../lib/db";
import { writeAudit } from "../../../../lib/auth";
import { hashClientIp } from "../../../../lib/security";
import { json, requireAdmin } from "../../../../lib/admin-api";
import { postSchema, type PostInput } from "../../../../lib/post-validation";
import { readingMinutes, slugify } from "../../../../lib/markdown";

const MAX_BODY = 260_000;

async function readJson(request: Request): Promise<unknown | null> {
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/** A "published" post dated in the future is really a scheduled post. */
function resolveStatus(input: PostInput, now: number): { status: PostInput["status"]; publishedAt: number | null } {
  if (input.status === "published") {
    const at = input.publishedAt ?? now;
    return at > now ? { status: "scheduled", publishedAt: at } : { status: "published", publishedAt: at };
  }
  return { status: input.status, publishedAt: input.publishedAt };
}

async function replaceTags(db: Db, postId: number, names: string[]) {
  await db.delete(schema.blogPostTags).where(eq(schema.blogPostTags.postId, postId));
  const seen = new Set<string>();
  for (const name of names) {
    const slug = slugify(name);
    if (seen.has(slug)) continue;
    seen.add(slug);
    await db.insert(schema.blogTags).values({ slug, name }).onConflictDoNothing();
    const [tag] = await db.select({ id: schema.blogTags.id }).from(schema.blogTags).where(eq(schema.blogTags.slug, slug)).limit(1);
    if (tag) await db.insert(schema.blogPostTags).values({ postId, tagId: tag.id }).onConflictDoNothing();
  }
}

function toRow(input: PostInput, now: number) {
  const { status, publishedAt } = resolveStatus(input, now);
  return {
    slug: input.slug,
    title: input.title,
    subtitle: input.subtitle || null,
    excerpt: input.excerpt,
    contentMd: input.contentMd,
    takeaways: input.takeaways || null,
    coverUrl: input.coverUrl || null,
    coverAlt: input.coverUrl ? input.coverAlt : null,
    categoryId: input.categoryId,
    authorName: input.authorName,
    status,
    publishedAt,
    seoTitle: input.seoTitle || null,
    metaDescription: input.metaDescription || null,
    canonicalUrl: input.canonicalUrl || null,
    ogImageUrl: input.ogImageUrl || null,
    hasAffiliate: input.hasAffiliate,
    affiliateDisclosure: input.affiliateDisclosure || null,
    featured: input.featured,
    editorPick: input.editorPick,
    readingMinutes: readingMinutes(input.contentMd),
    updatedAt: now,
  };
}

async function validateRefs(db: Db, input: PostInput, excludeId: number | null) {
  const [cat] = await db.select({ id: schema.blogCategories.id }).from(schema.blogCategories).where(eq(schema.blogCategories.id, input.categoryId)).limit(1);
  if (!cat) return { categoryId: "Choose a valid category." };
  const same = await db
    .select({ id: schema.blogPosts.id })
    .from(schema.blogPosts)
    .where(excludeId ? and(eq(schema.blogPosts.slug, input.slug), ne(schema.blogPosts.id, excludeId)) : eq(schema.blogPosts.slug, input.slug))
    .limit(1);
  if (same.length) return { slug: "That URL slug is already used by another article." };
  return null;
}

/** Create an article. */
export async function POST(request: Request) {
  try {
    const auth = await requireAdmin(request, "manage_content");
    if ("error" in auth) return auth.error;

    const parsed = postSchema.safeParse(await readJson(request));
    if (!parsed.success) return json({ ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) }, 422);

    const db = getDb();
    const refError = await validateRefs(db, parsed.data, null);
    if (refError) return json({ ok: false, error: Object.values(refError)[0], fieldErrors: refError }, 422);

    const now = Math.floor(Date.now() / 1000);
    const [created] = await db
      .insert(schema.blogPosts)
      .values({ ...toRow(parsed.data, now), authorId: auth.user.id, createdAt: now })
      .returning({ id: schema.blogPosts.id, slug: schema.blogPosts.slug });
    await replaceTags(db, created.id, parsed.data.tags);
    await writeAudit(db, { userId: auth.user.id, action: "post_created", entityType: "blog_post", entityId: String(created.id), details: { slug: created.slug, status: parsed.data.status }, ipHash: await hashClientIp(request) });
    return json({ ok: true, id: created.id, slug: created.slug }, 201);
  } catch (error) {
    console.error("create post failed", error);
    return json({ ok: false, error: "Something went wrong while saving." }, 500);
  }
}

/** Update an article. Body: { id, ...fields } */
export async function PATCH(request: Request) {
  try {
    const auth = await requireAdmin(request, "manage_content");
    if ("error" in auth) return auth.error;

    const body = (await readJson(request)) as Record<string, unknown> | null;
    const idParsed = z.number().int().positive().safeParse(body?.id);
    if (!body || !idParsed.success) return json({ ok: false, error: "Invalid request." }, 400);
    const id = idParsed.data;
    const { id: _ignored, ...rest } = body;

    const parsed = postSchema.safeParse(rest);
    if (!parsed.success) return json({ ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) }, 422);

    const db = getDb();
    const [existing] = await db.select({ id: schema.blogPosts.id }).from(schema.blogPosts).where(eq(schema.blogPosts.id, id)).limit(1);
    if (!existing) return json({ ok: false, error: "Article not found." }, 404);

    const refError = await validateRefs(db, parsed.data, id);
    if (refError) return json({ ok: false, error: Object.values(refError)[0], fieldErrors: refError }, 422);

    const now = Math.floor(Date.now() / 1000);
    await db.update(schema.blogPosts).set(toRow(parsed.data, now)).where(eq(schema.blogPosts.id, id));
    await replaceTags(db, id, parsed.data.tags);
    await writeAudit(db, { userId: auth.user.id, action: "post_updated", entityType: "blog_post", entityId: String(id), details: { slug: parsed.data.slug, status: parsed.data.status }, ipHash: await hashClientIp(request) });
    return json({ ok: true, id, slug: parsed.data.slug });
  } catch (error) {
    console.error("update post failed", error);
    return json({ ok: false, error: "Something went wrong while saving." }, 500);
  }
}

/** Permanently delete an article. Body: { id } */
export async function DELETE(request: Request) {
  try {
    const auth = await requireAdmin(request, "manage_content");
    if ("error" in auth) return auth.error;

    const parsed = z.object({ id: z.number().int().positive() }).safeParse(await readJson(request));
    if (!parsed.success) return json({ ok: false, error: "Invalid request." }, 400);

    const db = getDb();
    const deleted = await db.delete(schema.blogPosts).where(eq(schema.blogPosts.id, parsed.data.id)).returning({ id: schema.blogPosts.id, slug: schema.blogPosts.slug });
    if (deleted.length === 0) return json({ ok: false, error: "Article not found." }, 404);
    await writeAudit(db, { userId: auth.user.id, action: "post_deleted", entityType: "blog_post", entityId: String(parsed.data.id), details: { slug: deleted[0].slug }, ipHash: await hashClientIp(request) });
    return json({ ok: true });
  } catch (error) {
    console.error("delete post failed", error);
    return json({ ok: false, error: "Something went wrong." }, 500);
  }
}
