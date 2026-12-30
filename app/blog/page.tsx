import Link from "next/link";
import type { Metadata } from "next";
import { CtaBanner } from "../../components/CtaBanner";
import { CoverImage, PostCard, PostMeta } from "../../components/blog/PostCard";
import { getDb } from "../../lib/db";
import { getCategories, getEditorPicks, getFeatured, listPosts } from "../../lib/blog";
import { getShowcaseProducts } from "../../lib/affiliate-db";
import { DEFAULT_DISCLOSURE } from "../../lib/affiliate";
import { ProductCard } from "../../components/affiliate/ProductCard";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const sp = await searchParams;
  const q = one(sp.q).trim();
  const category = one(sp.category);
  const page = Number(one(sp.page)) || 1;
  const base: Metadata = {
    title: "Blog",
    description: "Practical digital marketing guides, tools and strategies to help businesses grow.",
    openGraph: {
      type: "website",
      siteName: "GrowAiMark",
      url: "/blog",
      title: "Blog | GrowAiMark",
      description: "Practical digital marketing guides, tools and strategies to help businesses grow.",
    },
    alternates: { types: { "application/rss+xml": "/rss.xml" }, canonical: category ? `/blog?category=${encodeURIComponent(category)}${page > 1 ? `&page=${page}` : ""}` : page > 1 ? `/blog?page=${page}` : "/blog" },
  };
  // Search result pages should not be indexed.
  return q ? { ...base, robots: { index: false, follow: true } } : base;
}

function href(params: { q?: string; category?: string; page?: number }) {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.category) sp.set("category", params.category);
  if (params.page && params.page > 1) sp.set("page", String(params.page));
  const qs = sp.toString();
  return qs ? `/blog?${qs}` : "/blog";
}

export default async function BlogPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 100);
  const category = one(sp.category).slice(0, 60);
  const pageParam = Math.floor(Number(one(sp.page))) || 1;

  const db = getDb();
  const categories = await getCategories(db);
  const activeCategory = categories.find((c) => c.slug === category);
  const filtered = Boolean(q || activeCategory);
  const showFeatured = !filtered && pageParam === 1;

  const featured = !filtered ? await getFeatured(db) : null;
  const list = await listPosts(db, { q, categorySlug: activeCategory?.slug, page: pageParam, excludeId: featured?.id });
  const picks = showFeatured ? await getEditorPicks(db, 4) : [];
  const tools = showFeatured ? await getShowcaseProducts(db, 6) : [];
  const nothingYet = !filtered && !featured && list.total === 0;

  return (
    <>
      <section className="border-b border-line bg-white px-5 pb-10 pt-14 md:pt-20">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">GrowAiMark Blog</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
            Practical digital marketing guides, tools and strategies to help businesses grow.
          </p>

          <form action="/blog" method="get" role="search" className="mt-7 flex max-w-xl gap-2">
            <label htmlFor="blog-search" className="sr-only">Search articles</label>
            <input
              id="blog-search"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Search articles"
              maxLength={100}
              className="min-w-0 flex-1 rounded-xl border border-line bg-white px-4 py-3 text-base focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/30"
            />
            <button type="submit" className="rounded-xl bg-navy-900 px-5 py-3 font-bold text-white hover:bg-navy-800">Search</button>
          </form>

          <nav aria-label="Article categories" className="mt-7 flex flex-wrap gap-2">
            <Link href="/blog" aria-current={!activeCategory ? "page" : undefined} className={`rounded-full px-4 py-2 text-sm font-semibold ${!activeCategory ? "bg-navy-900 text-white" : "bg-surface text-navy-800 hover:bg-slate-200"}`}>
              All Articles
            </Link>
            {categories.map((c) => (
              <Link key={c.slug} href={href({ category: c.slug })} aria-current={activeCategory?.slug === c.slug ? "page" : undefined} className={`rounded-full px-4 py-2 text-sm font-semibold ${activeCategory?.slug === c.slug ? "bg-navy-900 text-white" : "bg-surface text-navy-800 hover:bg-slate-200"}`}>
                {c.name}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 py-12">
        {nothingYet ? (
          <div className="rounded-3xl bg-surface p-10 text-center">
            <h2 className="text-2xl font-extrabold">Articles are on the way</h2>
            <p className="mx-auto mt-3 max-w-md text-lg text-muted">We are preparing our first guides. In the meantime, see how we can help your business.</p>
            <Link href="/services" className="mt-6 inline-block rounded-xl bg-electric px-6 py-3 font-bold text-white hover:bg-blue-600">Explore Our Services</Link>
          </div>
        ) : (
          <>
            {showFeatured && featured && (
              <article className="grid gap-8 md:grid-cols-2 md:items-center">
                <Link href={`/blog/${featured.slug}`} tabIndex={-1} aria-hidden="true"><CoverImage post={featured} priority /></Link>
                <div>
                  {featured.categoryName && <Link href={href({ category: featured.categorySlug ?? "" })} className="text-sm font-bold text-electric hover:underline">{featured.categoryName}</Link>}
                  <h2 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">
                    <Link href={`/blog/${featured.slug}`} className="hover:text-electric">{featured.title}</Link>
                  </h2>
                  <p className="mt-4 text-lg leading-relaxed text-muted">{featured.excerpt}</p>
                  <p className="mt-4 text-sm text-muted">By {featured.authorName}</p>
                  <div className="mt-1"><PostMeta post={featured} /></div>
                  <Link href={`/blog/${featured.slug}`} className="mt-5 inline-block rounded-xl bg-electric px-5 py-3 font-bold text-white hover:bg-blue-600">Read Article</Link>
                </div>
              </article>
            )}

            <section className={showFeatured && featured ? "mt-16" : ""} aria-labelledby="latest-heading">
              <h2 id="latest-heading" className="text-2xl font-extrabold tracking-tight">
                {q ? `Search results for “${q}”` : activeCategory ? activeCategory.name : "Latest Articles"}
              </h2>
              {q || activeCategory ? <p className="mt-1 text-muted">{list.total} {list.total === 1 ? "article" : "articles"} found</p> : null}

              {list.items.length === 0 ? (
                <div className="mt-6 rounded-2xl bg-surface p-8">
                  <h3 className="text-lg font-bold">{q ? "No articles match your search" : "No articles in this category yet"}</h3>
                  <p className="mt-2 text-muted">{q ? "Check the spelling, try fewer words, or browse a category." : "New articles are added regularly. Try another category."}</p>
                  <Link href="/blog" className="mt-4 inline-block font-bold text-electric hover:underline">View all articles</Link>
                </div>
              ) : (
                <div className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                  {list.items.map((p) => <PostCard key={p.id} post={p} />)}
                </div>
              )}

              {list.pages > 1 && (
                <nav aria-label="Pagination" className="mt-12 flex items-center justify-between gap-4">
                  {list.page > 1 ? (
                    <Link href={href({ q, category: activeCategory?.slug, page: list.page - 1 })} rel="prev" className="rounded-xl border border-line px-5 py-2.5 font-semibold hover:bg-surface">← Newer</Link>
                  ) : <span />}
                  <p className="text-sm text-muted">Page {list.page} of {list.pages}</p>
                  {list.page < list.pages ? (
                    <Link href={href({ q, category: activeCategory?.slug, page: list.page + 1 })} rel="next" className="rounded-xl border border-line px-5 py-2.5 font-semibold hover:bg-surface">Older →</Link>
                  ) : <span />}
                </nav>
              )}
            </section>

            {picks.length > 0 && (
              <section className="mt-16 rounded-3xl bg-surface p-8" aria-labelledby="picks-heading">
                <h2 id="picks-heading" className="text-2xl font-extrabold tracking-tight">Editor&apos;s Picks</h2>
                <ul className="mt-5 grid gap-5 md:grid-cols-2">
                  {picks.map((p) => (
                    <li key={p.id}>
                      <Link href={`/blog/${p.slug}`} className="text-lg font-bold leading-snug hover:text-electric">{p.title}</Link>
                      <div className="mt-1"><PostMeta post={p} /></div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {tools.length > 0 && (
              <section className="mt-16" aria-labelledby="tools-heading">
                <h2 id="tools-heading" className="text-2xl font-extrabold tracking-tight">Recommended Marketing Tools</h2>
                <p className="mt-2 text-sm text-muted">{DEFAULT_DISCLOSURE.replace("in this article", "on this page")}</p>
                <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {tools.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      <CtaBanner title="Need Help Growing Your Business?" text="Our team can help with SEO, advertising, tracking and automation." label="Explore Our Services" href="/services" />
    </>
  );
}
