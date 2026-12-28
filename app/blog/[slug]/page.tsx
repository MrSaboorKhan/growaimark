import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CtaBanner } from "../../../components/CtaBanner";
import { CoverImage, PostCard } from "../../../components/blog/PostCard";
import { getDb } from "../../../lib/db";
import { formatDate, getPostBySlug, getRelated } from "../../../lib/blog";
import { renderMarkdown } from "../../../lib/markdown";
import { extractShortcodes, splitHtml } from "../../../lib/shortcodes";
import { getActiveProductsBySlugs } from "../../../lib/affiliate-db";
import { DEFAULT_DISCLOSURE, type ProductView } from "../../../lib/affiliate";
import { ProductCard } from "../../../components/affiliate/ProductCard";
import { CompareTable } from "../../../components/affiliate/CompareTable";
import { site } from "../../../lib/site";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const found = await getPostBySlug(getDb(), slug);
  if (!found) return { title: "Article not found", robots: { index: false } };
  const { post } = found;
  const title = post.seoTitle || post.title;
  const description = post.metaDescription || post.excerpt;
  const image = post.ogImageUrl || post.coverUrl || undefined;
  return {
    title,
    description,
    alternates: { canonical: post.canonicalUrl || `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/blog/${post.slug}`,
      publishedTime: post.publishedAt ? new Date(post.publishedAt * 1000).toISOString() : undefined,
      modifiedTime: new Date(post.updatedAt * 1000).toISOString(),
      authors: [post.authorName],
      images: image ? [{ url: image }] : undefined,
    },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images: image ? [image] : undefined },
  };
}

const safeJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export default async function ArticlePage({ params }: { params: Params }) {
  const { slug } = await params;
  const db = getDb();
  const found = await getPostBySlug(db, slug);
  if (!found) notFound();

  const { post, categoryName, categorySlug, tags } = found;
  const { md: mdWithCodes, codes } = extractShortcodes(post.contentMd);
  const { html, toc } = renderMarkdown(mdWithCodes);
  const products = await getActiveProductsBySlugs(db, Array.from(new Set(codes.flatMap((c) => c.slugs))));
  const segments = splitHtml(html);
  const showsProducts = codes.some((c) => c.slugs.some((s) => products.has(s)));
  const showDisclosure = post.hasAffiliate || showsProducts;
  const related = await getRelated(db, post.id, post.categoryId, 3);
  const takeaways = (post.takeaways ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  const showUpdated = post.publishedAt && post.updatedAt - post.publishedAt > 86400;
  const url = `${site.url}/blog/${post.slug}`;
  const rawImage = post.ogImageUrl || post.coverUrl;
  const image = rawImage && rawImage.startsWith("/") ? `${site.url}${rawImage}` : rawImage;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: post.title,
        description: post.metaDescription || post.excerpt,
        ...(image ? { image: [image] } : {}),
        datePublished: post.publishedAt ? new Date(post.publishedAt * 1000).toISOString() : undefined,
        dateModified: new Date(post.updatedAt * 1000).toISOString(),
        author: { "@type": "Person", name: post.authorName },
        publisher: { "@type": "Organization", name: site.name, url: site.url },
        mainEntityOfPage: url,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: site.url },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${site.url}/blog` },
          ...(categoryName ? [{ "@type": "ListItem", position: 3, name: categoryName, item: `${site.url}/blog?category=${categorySlug}` }] : []),
          { "@type": "ListItem", position: categoryName ? 4 : 3, name: post.title, item: url },
        ],
      },
    ],
  };

  const tocList = (
    <ol className="space-y-2 text-[15px]">
      {toc.map((t) => (
        <li key={t.id} className={t.level === 3 ? "pl-4" : ""}>
          <a href={`#${t.id}`} className="text-muted hover:text-electric">{t.text}</a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <article className="px-5 pb-8 pt-10 md:pt-14">
        <div className="mx-auto max-w-6xl">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <li><Link href="/" className="hover:text-electric">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/blog" className="hover:text-electric">Blog</Link></li>
              {categoryName && (<><li aria-hidden="true">/</li><li><Link href={`/blog?category=${categorySlug}`} className="hover:text-electric">{categoryName}</Link></li></>)}
            </ol>
          </nav>

          <header className="mx-auto mt-6 max-w-[46rem] lg:mx-0 lg:max-w-3xl">
            {categoryName && <Link href={`/blog?category=${categorySlug}`} className="text-sm font-bold text-electric hover:underline">{categoryName}</Link>}
            <h1 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">{post.title}</h1>
            {post.subtitle && <p className="mt-4 text-xl leading-relaxed text-muted">{post.subtitle}</p>}
            <p className="mt-5 text-sm text-muted">
              By <span className="font-semibold text-ink">{post.authorName}</span>
              {" · "}
              <time dateTime={new Date((post.publishedAt ?? 0) * 1000).toISOString()}>{formatDate(post.publishedAt)}</time>
              {showUpdated && <> {" · "} Updated <time dateTime={new Date(post.updatedAt * 1000).toISOString()}>{formatDate(post.updatedAt)}</time></>}
              {" · "}
              {post.readingMinutes} min read
            </p>
          </header>

          <div className="mt-8 max-w-4xl">
            <figure>
              <CoverImage post={{ coverUrl: post.coverUrl, coverAlt: post.coverAlt, categoryName }} priority />
            </figure>
          </div>

          <div className="mt-10 lg:grid lg:grid-cols-[minmax(0,46rem)_16rem] lg:gap-14">
            <div>
              {toc.length > 0 && (
                <details className="mb-8 rounded-2xl border border-line p-4 lg:hidden">
                  <summary className="cursor-pointer font-bold">Table of contents</summary>
                  <div className="mt-3">{tocList}</div>
                </details>
              )}

              {showDisclosure && (
                <p role="note" className="mb-8 rounded-xl border border-line bg-surface px-4 py-3 text-[15px] leading-relaxed text-slate-700">
                  {post.affiliateDisclosure || DEFAULT_DISCLOSURE}{" "}
                  <Link href="/affiliate-disclosure" className="font-semibold text-electric hover:underline">Learn more</Link>
                </p>
              )}

              <div className="space-y-8">
                {segments.map((seg, i) => {
                  if (seg.kind === "html") return <div key={i} className="post-body" dangerouslySetInnerHTML={{ __html: seg.html }} />;
                  const code = codes[seg.index];
                  if (code.type === "product") {
                    const product = products.get(code.slugs[0]);
                    return product ? <ProductCard key={i} product={product} from={post.slug} /> : null;
                  }
                  const list = code.slugs.map((s) => products.get(s)).filter((p): p is ProductView => Boolean(p));
                  return <CompareTable key={i} products={list} from={post.slug} />;
                })}
              </div>

              {takeaways.length > 0 && (
                <section aria-labelledby="takeaways" className="mt-12 rounded-2xl bg-surface p-6">
                  <h2 id="takeaways" className="text-xl font-extrabold">Key takeaways</h2>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-lg leading-relaxed">
                    {takeaways.map((t, i) => <li key={i}>{t}</li>)}
                  </ul>
                </section>
              )}

              {tags.length > 0 && (
                <ul className="mt-8 flex flex-wrap gap-2" aria-label="Tags">
                  {tags.map((t) => <li key={t} className="rounded-full bg-surface px-3 py-1 text-sm font-semibold text-navy-800">{t}</li>)}
                </ul>
              )}

              <section aria-label="About the author" className="mt-10 flex gap-4 border-t border-line pt-8">
                <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-navy-900 font-extrabold text-white">{post.authorName.slice(0, 1).toUpperCase()}</span>
                <div>
                  <p className="font-bold">{post.authorName}</p>
                  <p className="mt-1 text-muted">Writing for {site.name}, {site.description.charAt(0).toLowerCase() + site.description.slice(1)}</p>
                </div>
              </section>
            </div>

            {toc.length > 0 && (
              <aside className="hidden lg:block" aria-label="Table of contents">
                <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2">
                  <p className="text-sm font-bold">On this page</p>
                  <div className="mt-3">{tocList}</div>
                </div>
              </aside>
            )}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="border-t border-line px-5 py-14" aria-labelledby="related-heading">
          <div className="mx-auto max-w-6xl">
            <h2 id="related-heading" className="text-2xl font-extrabold tracking-tight">Related articles</h2>
            <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => <PostCard key={p.id} post={p} />)}
            </div>
          </div>
        </section>
      )}

      <CtaBanner title="Need Help Growing Your Business?" text="Our team can help with SEO, advertising, tracking and automation." label="Explore Our Services" href="/services" />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(jsonLd) }} />
    </>
  );
}
