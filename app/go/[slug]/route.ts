import { and, eq } from "drizzle-orm";
import { getDb, schema } from "../../../lib/db";

// Clicks that come from bots, link previews or browser prefetching are not counted.
const NOT_A_PERSON = /bot|crawl|spider|slurp|preview|prefetch|facebookexternalhit|headless|lighthouse|curl|wget|python-requests/i;

/**
 * Recommended-tool links point here (/go/product-name). We count the click (no IP or personal data is stored)
 * and send the visitor on to the partner's site. Redirects are temporary (302) and never indexed.
 */
export async function GET(request: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) return new Response("Not found", { status: 404, headers });

  const db = getDb();
  const [product] = await db
    .select({ id: schema.affiliateProducts.id, affiliateUrl: schema.affiliateProducts.affiliateUrl, websiteUrl: schema.affiliateProducts.websiteUrl })
    .from(schema.affiliateProducts)
    .where(and(eq(schema.affiliateProducts.slug, slug), eq(schema.affiliateProducts.status, "active")))
    .limit(1);
  const target = product?.affiliateUrl || product?.websiteUrl;
  if (!product || !target || !/^https:\/\//i.test(target)) return new Response("Not found", { status: 404, headers });

  try {
    const ua = request.headers.get("user-agent") ?? "";
    const prefetch = /prefetch|prerender/i.test(`${request.headers.get("purpose") ?? ""} ${request.headers.get("sec-purpose") ?? ""}`);
    if (request.method === "GET" && ua && !NOT_A_PERSON.test(ua) && !prefetch) {
      const from = new URL(request.url).searchParams.get("from") ?? "";
      let postId: number | null = null;
      if (/^[a-z0-9-]{1,120}$/.test(from)) {
        const [post] = await db.select({ id: schema.blogPosts.id }).from(schema.blogPosts).where(eq(schema.blogPosts.slug, from)).limit(1);
        postId = post?.id ?? null;
      }
      await db.insert(schema.affiliateClicks).values({ productId: product.id, postId });
    }
  } catch (error) {
    console.error("affiliate click not recorded", error); // never block the visitor
  }

  return new Response(null, { status: 302, headers: { ...headers, Location: target } });
}
