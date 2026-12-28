import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import type { Db } from "./db";
import * as s from "../db/schema";
import type { ProductView } from "./affiliate";

const viewColumns = {
  id: s.affiliateProducts.id,
  slug: s.affiliateProducts.slug,
  name: s.affiliateProducts.name,
  brand: s.affiliateProducts.brand,
  logoUrl: s.affiliateProducts.logoUrl,
  category: s.affiliateProducts.category,
  shortDescription: s.affiliateProducts.shortDescription,
  detailedDescription: s.affiliateProducts.detailedDescription,
  features: s.affiliateProducts.features,
  pros: s.affiliateProducts.pros,
  cons: s.affiliateProducts.cons,
  suitableFor: s.affiliateProducts.suitableFor,
  pricingText: s.affiliateProducts.pricingText,
  pricingVerifiedOn: s.affiliateProducts.pricingVerifiedOn,
  disclosure: s.affiliateProducts.disclosure,
};

/** Only ACTIVE products are ever returned to the public site. Order follows the requested slugs. */
export async function getActiveProductsBySlugs(db: Db, slugs: string[]): Promise<Map<string, ProductView>> {
  const map = new Map<string, ProductView>();
  if (slugs.length === 0) return map;
  const rows = await db
    .select(viewColumns)
    .from(s.affiliateProducts)
    .where(and(eq(s.affiliateProducts.status, "active"), inArray(s.affiliateProducts.slug, slugs)));
  for (const r of rows) map.set(r.slug, r);
  return map;
}

export async function getShowcaseProducts(db: Db, limit = 6): Promise<ProductView[]> {
  return db
    .select(viewColumns)
    .from(s.affiliateProducts)
    .where(and(eq(s.affiliateProducts.status, "active"), eq(s.affiliateProducts.showOnBlog, true)))
    .orderBy(asc(s.affiliateProducts.sortOrder), desc(s.affiliateProducts.id))
    .limit(limit);
}

export async function listProductsAdmin(db: Db) {
  const products = await db
    .select({
      id: s.affiliateProducts.id,
      slug: s.affiliateProducts.slug,
      name: s.affiliateProducts.name,
      brand: s.affiliateProducts.brand,
      logoUrl: s.affiliateProducts.logoUrl,
      category: s.affiliateProducts.category,
      status: s.affiliateProducts.status,
      networkName: s.affiliateProducts.networkName,
    })
    .from(s.affiliateProducts)
    .orderBy(asc(s.affiliateProducts.name));

  const since = Math.floor(Date.now() / 1000) - 30 * 24 * 3600;
  const counts = await db
    .select({
      productId: s.affiliateClicks.productId,
      total: sql<number>`count(*)`,
      last30: sql<number>`sum(case when ${s.affiliateClicks.createdAt} > ${since} then 1 else 0 end)`,
    })
    .from(s.affiliateClicks)
    .groupBy(s.affiliateClicks.productId);
  const byId = new Map(counts.map((c) => [c.productId, c]));
  return products.map((p) => ({ ...p, clicksTotal: byId.get(p.id)?.total ?? 0, clicks30: Number(byId.get(p.id)?.last30 ?? 0) }));
}

export async function getProductForEdit(db: Db, id: number) {
  const [row] = await db.select().from(s.affiliateProducts).where(eq(s.affiliateProducts.id, id)).limit(1);
  return row ?? null;
}
