import { z } from "zod";
import { and, asc, eq, like, ne, or } from "drizzle-orm";
import { getDb, schema } from "../../../../lib/db";
import type { Db } from "../../../../lib/db";
import { writeAudit } from "../../../../lib/auth";
import { hashClientIp } from "../../../../lib/security";
import { json, requireAdmin } from "../../../../lib/admin-api";
import { productSchema, type ProductInput } from "../../../../lib/affiliate-validation";

async function readJson(request: Request): Promise<unknown | null> {
  try {
    const raw = await request.text();
    if (raw.length > 30_000) return null;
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

function toRow(p: ProductInput) {
  const n = (v: string) => v || null;
  return {
    slug: p.slug, name: p.name, brand: n(p.brand), logoUrl: n(p.logoUrl), category: p.category,
    shortDescription: p.shortDescription, detailedDescription: n(p.detailedDescription),
    features: n(p.features), pros: n(p.pros), cons: n(p.cons), suitableFor: n(p.suitableFor),
    pricingText: n(p.pricingText), pricingVerifiedOn: n(p.pricingVerifiedOn),
    websiteUrl: n(p.websiteUrl), affiliateUrl: n(p.affiliateUrl), networkName: n(p.networkName),
    commissionNote: n(p.commissionNote), disclosure: n(p.disclosure),
    status: p.status, showOnBlog: p.showOnBlog, sortOrder: p.sortOrder,
    updatedAt: Math.floor(Date.now() / 1000),
  };
}

async function slugTaken(db: Db, slug: string, excludeId: number | null) {
  const rows = await db
    .select({ id: schema.affiliateProducts.id })
    .from(schema.affiliateProducts)
    .where(excludeId ? and(eq(schema.affiliateProducts.slug, slug), ne(schema.affiliateProducts.id, excludeId)) : eq(schema.affiliateProducts.slug, slug))
    .limit(1);
  return rows.length > 0;
}

/** Short list for the article editor's product picker. */
export async function GET(request: Request) {
  try {
    const auth = await requireAdmin(request, "manage_content");
    if ("error" in auth) return auth.error;
    const items = await getDb()
      .select({ id: schema.affiliateProducts.id, slug: schema.affiliateProducts.slug, name: schema.affiliateProducts.name, brand: schema.affiliateProducts.brand, category: schema.affiliateProducts.category, status: schema.affiliateProducts.status })
      .from(schema.affiliateProducts)
      .orderBy(asc(schema.affiliateProducts.name));
    return json({ ok: true, items });
  } catch (error) {
    console.error("list affiliate failed", error);
    return json({ ok: false, error: "Something went wrong." }, 500);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin(request, "manage_content");
    if ("error" in auth) return auth.error;
    const parsed = productSchema.safeParse(await readJson(request));
    if (!parsed.success) return json({ ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) }, 422);

    const db = getDb();
    if (await slugTaken(db, parsed.data.slug, null)) return json({ ok: false, error: "That URL name is already used by another product.", fieldErrors: { slug: "That URL name is already used by another product." } }, 422);

    const [row] = await db.insert(schema.affiliateProducts).values(toRow(parsed.data)).returning({ id: schema.affiliateProducts.id });
    await writeAudit(db, { userId: auth.user.id, action: "affiliate_created", entityType: "affiliate_product", entityId: String(row.id), details: { slug: parsed.data.slug }, ipHash: await hashClientIp(request) });
    return json({ ok: true, id: row.id }, 201);
  } catch (error) {
    console.error("create affiliate failed", error);
    return json({ ok: false, error: "Something went wrong while saving." }, 500);
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await requireAdmin(request, "manage_content");
    if ("error" in auth) return auth.error;
    const body = (await readJson(request)) as Record<string, unknown> | null;
    const idParsed = z.number().int().positive().safeParse(body?.id);
    if (!body || !idParsed.success) return json({ ok: false, error: "Invalid request." }, 400);
    const { id: _ignored, ...rest } = body;

    const parsed = productSchema.safeParse(rest);
    if (!parsed.success) return json({ ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) }, 422);

    const db = getDb();
    const [existing] = await db.select({ id: schema.affiliateProducts.id, slug: schema.affiliateProducts.slug }).from(schema.affiliateProducts).where(eq(schema.affiliateProducts.id, idParsed.data)).limit(1);
    if (!existing) return json({ ok: false, error: "Product not found." }, 404);
    if (await slugTaken(db, parsed.data.slug, idParsed.data)) return json({ ok: false, error: "That URL name is already used by another product.", fieldErrors: { slug: "That URL name is already used by another product." } }, 422);
    if (existing.slug !== parsed.data.slug && (await usedBy(db, existing.slug)).length > 0) {
      return json({ ok: false, error: "This product is used in articles, so its URL name cannot be changed. Edit the other fields instead.", fieldErrors: { slug: "Cannot change while articles use this product." } }, 409);
    }

    await db.update(schema.affiliateProducts).set(toRow(parsed.data)).where(eq(schema.affiliateProducts.id, idParsed.data));
    await writeAudit(db, { userId: auth.user.id, action: "affiliate_updated", entityType: "affiliate_product", entityId: String(idParsed.data), details: { slug: parsed.data.slug, status: parsed.data.status }, ipHash: await hashClientIp(request) });
    return json({ ok: true, id: idParsed.data });
  } catch (error) {
    console.error("update affiliate failed", error);
    return json({ ok: false, error: "Something went wrong while saving." }, 500);
  }
}

async function usedBy(db: Db, slug: string) {
  return db
    .select({ title: schema.blogPosts.title })
    .from(schema.blogPosts)
    .where(or(like(schema.blogPosts.contentMd, `%{{product:${slug}}}%`), like(schema.blogPosts.contentMd, `%{{compare:%${slug}%}}%`)))
    .limit(3);
}

export async function DELETE(request: Request) {
  try {
    const auth = await requireAdmin(request, "manage_content");
    if ("error" in auth) return auth.error;
    const parsed = z.object({ id: z.number().int().positive() }).safeParse(await readJson(request));
    if (!parsed.success) return json({ ok: false, error: "Invalid request." }, 400);

    const db = getDb();
    const [product] = await db.select({ slug: schema.affiliateProducts.slug }).from(schema.affiliateProducts).where(eq(schema.affiliateProducts.id, parsed.data.id)).limit(1);
    if (!product) return json({ ok: false, error: "Product not found." }, 404);

    const used = await usedBy(db, product.slug);
    if (used.length > 0) {
      return json({ ok: false, error: `This product is used in: ${used.map((p) => `"${p.title}"`).join(", ")}. Remove it from the article first, or set the product to Inactive instead.` }, 409);
    }
    await db.delete(schema.affiliateProducts).where(eq(schema.affiliateProducts.id, parsed.data.id));
    await writeAudit(db, { userId: auth.user.id, action: "affiliate_deleted", entityType: "affiliate_product", entityId: String(parsed.data.id), details: { slug: product.slug }, ipHash: await hashClientIp(request) });
    return json({ ok: true });
  } catch (error) {
    console.error("delete affiliate failed", error);
    return json({ ok: false, error: "Something went wrong." }, 500);
  }
}
