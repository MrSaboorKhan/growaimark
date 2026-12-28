import { and, asc, count, desc, eq, inArray, isNotNull, lte, ne, sql } from "drizzle-orm";
import type { Db } from "./db";
import * as s from "../db/schema";

export const PAGE_SIZE = 9;
const nowSec = () => Math.floor(Date.now() / 1000);

/** A post is public when it is published or scheduled AND its publication time has passed. */
const visible = (now = nowSec()) =>
  and(inArray(s.blogPosts.status, ["published", "scheduled"]), isNotNull(s.blogPosts.publishedAt), lte(s.blogPosts.publishedAt, now))!;

const cardColumns = {
  id: s.blogPosts.id,
  slug: s.blogPosts.slug,
  title: s.blogPosts.title,
  excerpt: s.blogPosts.excerpt,
  coverUrl: s.blogPosts.coverUrl,
  coverAlt: s.blogPosts.coverAlt,
  publishedAt: s.blogPosts.publishedAt,
  readingMinutes: s.blogPosts.readingMinutes,
  authorName: s.blogPosts.authorName,
  categoryName: s.blogCategories.name,
  categorySlug: s.blogCategories.slug,
};

export type PostCardData = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  coverAlt: string | null;
  publishedAt: number | null;
  readingMinutes: number;
  authorName: string;
  categoryName: string | null;
  categorySlug: string | null;
};

const joinCategory = eq(s.blogCategories.id, s.blogPosts.categoryId);

export async function getCategories(db: Db) {
  return db.select().from(s.blogCategories).orderBy(asc(s.blogCategories.sortOrder));
}

export async function listPosts(
  db: Db,
  opts: { q?: string; categorySlug?: string; page?: number; excludeId?: number | null },
): Promise<{ items: PostCardData[]; total: number; page: number; pages: number }> {
  const conditions = [visible()];
  const q = (opts.q ?? "").trim().slice(0, 100);
  if (q) {
    const pattern = `%${q.replace(/[\\%_]/g, (m) => "\\" + m)}%`;
    conditions.push(
      sql`(${s.blogPosts.title} LIKE ${pattern} ESCAPE '\\' OR ${s.blogPosts.excerpt} LIKE ${pattern} ESCAPE '\\' OR ${s.blogPosts.contentMd} LIKE ${pattern} ESCAPE '\\')`,
    );
  }
  if (opts.categorySlug) conditions.push(eq(s.blogCategories.slug, opts.categorySlug));
  if (opts.excludeId) conditions.push(ne(s.blogPosts.id, opts.excludeId));
  const where = and(...conditions);

  const [{ n }] = await db
    .select({ n: count() })
    .from(s.blogPosts)
    .leftJoin(s.blogCategories, joinCategory)
    .where(where);

  const pages = Math.max(1, Math.ceil(n / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.floor(opts.page ?? 1)), pages);

  const items = await db
    .select(cardColumns)
    .from(s.blogPosts)
    .leftJoin(s.blogCategories, joinCategory)
    .where(where)
    .orderBy(desc(s.blogPosts.publishedAt), desc(s.blogPosts.id))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  return { items, total: n, page, pages };
}

/** The post marked "featured" (newest first), or just the newest post. */
export async function getFeatured(db: Db): Promise<PostCardData | null> {
  const base = () => db.select(cardColumns).from(s.blogPosts).leftJoin(s.blogCategories, joinCategory);
  const [marked] = await base()
    .where(and(visible(), eq(s.blogPosts.featured, true)))
    .orderBy(desc(s.blogPosts.publishedAt))
    .limit(1);
  if (marked) return marked;
  const [latest] = await base().where(visible()).orderBy(desc(s.blogPosts.publishedAt), desc(s.blogPosts.id)).limit(1);
  return latest ?? null;
}

/** The newest public posts, for the homepage. Never throws: the homepage must work even if the blog fails. */
export async function getLatestPosts(db: Db, limit = 3): Promise<PostCardData[]> {
  try {
    return await db
      .select(cardColumns)
      .from(s.blogPosts)
      .leftJoin(s.blogCategories, joinCategory)
      .where(visible())
      .orderBy(desc(s.blogPosts.publishedAt), desc(s.blogPosts.id))
      .limit(limit);
  } catch (error) {
    console.error("could not load latest posts", error);
    return [];
  }
}

export async function getEditorPicks(db: Db, limit = 4): Promise<PostCardData[]> {
  return db
    .select(cardColumns)
    .from(s.blogPosts)
    .leftJoin(s.blogCategories, joinCategory)
    .where(and(visible(), eq(s.blogPosts.editorPick, true)))
    .orderBy(desc(s.blogPosts.publishedAt))
    .limit(limit);
}

export async function getPostBySlug(db: Db, slug: string) {
  const [row] = await db
    .select({
      post: s.blogPosts,
      categoryName: s.blogCategories.name,
      categorySlug: s.blogCategories.slug,
    })
    .from(s.blogPosts)
    .leftJoin(s.blogCategories, joinCategory)
    .where(and(eq(s.blogPosts.slug, slug), visible()))
    .limit(1);
  if (!row) return null;
  const tags = await getTagNames(db, row.post.id);
  return { ...row, tags };
}

export async function getTagNames(db: Db, postId: number): Promise<string[]> {
  const rows = await db
    .select({ name: s.blogTags.name })
    .from(s.blogPostTags)
    .innerJoin(s.blogTags, eq(s.blogTags.id, s.blogPostTags.tagId))
    .where(eq(s.blogPostTags.postId, postId))
    .orderBy(asc(s.blogTags.name));
  return rows.map((r) => r.name);
}

/** Up to 3 related posts: same category first, then the newest others. */
export async function getRelated(db: Db, postId: number, categoryId: number, limit = 3): Promise<PostCardData[]> {
  const base = () => db.select(cardColumns).from(s.blogPosts).leftJoin(s.blogCategories, joinCategory);
  const same = await base()
    .where(and(visible(), eq(s.blogPosts.categoryId, categoryId), ne(s.blogPosts.id, postId)))
    .orderBy(desc(s.blogPosts.publishedAt))
    .limit(limit);
  if (same.length >= limit) return same;
  const ids = [postId, ...same.map((p) => p.id)];
  const more = await base()
    .where(and(visible(), sql`${s.blogPosts.id} NOT IN (${sql.join(ids.map((i) => sql`${i}`), sql`, `)})`))
    .orderBy(desc(s.blogPosts.publishedAt))
    .limit(limit - same.length);
  return [...same, ...more];
}

export async function listAllForSitemap(db: Db) {
  return db
    .select({ slug: s.blogPosts.slug, updatedAt: s.blogPosts.updatedAt, publishedAt: s.blogPosts.publishedAt })
    .from(s.blogPosts)
    .where(visible())
    .orderBy(desc(s.blogPosts.publishedAt));
}

export async function listForFeed(db: Db, limit = 20) {
  return db
    .select({ ...cardColumns })
    .from(s.blogPosts)
    .leftJoin(s.blogCategories, joinCategory)
    .where(visible())
    .orderBy(desc(s.blogPosts.publishedAt))
    .limit(limit);
}

/* ---------- Admin ---------- */

export async function listAllPostsForAdmin(db: Db) {
  return db
    .select({
      id: s.blogPosts.id,
      slug: s.blogPosts.slug,
      title: s.blogPosts.title,
      status: s.blogPosts.status,
      publishedAt: s.blogPosts.publishedAt,
      updatedAt: s.blogPosts.updatedAt,
      categoryName: s.blogCategories.name,
    })
    .from(s.blogPosts)
    .leftJoin(s.blogCategories, joinCategory)
    .orderBy(desc(s.blogPosts.updatedAt))
    .limit(500);
}

export async function getPostForEdit(db: Db, id: number) {
  const [post] = await db.select().from(s.blogPosts).where(eq(s.blogPosts.id, id)).limit(1);
  if (!post) return null;
  return { post, tags: await getTagNames(db, id) };
}

export function formatDate(ts: number | null | undefined): string {
  if (!ts) return "";
  return new Date(ts * 1000).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}
