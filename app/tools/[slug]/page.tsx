import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CtaBanner } from "../../../components/CtaBanner";
import { ToolCard } from "../../../components/tools/ToolCard";
import { renderTool } from "../../../components/tools";
import { getDb } from "../../../lib/db";
import { getDisabledSlugs } from "../../../lib/tools/data";
import { getTool, tools } from "../../../lib/tools/registry";
import { site } from "../../../lib/site";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const tool = getTool((await params).slug);
  if (!tool) return { title: "Tool not found", robots: { index: false } };
  const fullTitle = `${tool.seoTitle} | ${site.name}`;
  return {
    title: tool.seoTitle,
    description: tool.metaDescription,
    alternates: { canonical: `/tools/${tool.slug}` },
    openGraph: { type: "website", siteName: site.name, url: `/tools/${tool.slug}`, title: fullTitle, description: tool.metaDescription },
    twitter: { card: "summary_large_image", title: fullTitle, description: tool.metaDescription },
  };
}

const safeJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export default async function ToolPage({ params }: { params: Params }) {
  const { slug } = await params;
  const tool = getTool(slug);
  const ui = tool ? renderTool(tool.slug) : null;
  if (!tool || !ui) notFound();

  const disabled = await getDisabledSlugs(getDb());
  if (disabled.has(tool.slug)) notFound();
  const related = tool.related.map((s) => tools.find((t) => t.slug === s)).filter((t): t is NonNullable<typeof t> => !!t && !disabled.has(t.slug));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: tool.name,
        url: `${site.url}/tools/${tool.slug}`,
        description: tool.metaDescription,
        applicationCategory: tool.appCategory,
        operatingSystem: "Any (web browser)",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@type": "Organization", name: site.name, url: site.url },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: site.url },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${site.url}/tools` },
          { "@type": "ListItem", position: 3, name: tool.name, item: `${site.url}/tools/${tool.slug}` },
        ],
      },
    ],
  };

  return (
    <>
      <div className="px-5 pb-6 pt-10 md:pt-14">
        <div className="mx-auto max-w-4xl">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li><Link href="/" className="hover:text-electric">Home</Link></li><li aria-hidden="true">/</li>
              <li><Link href="/tools" className="hover:text-electric">Tools</Link></li><li aria-hidden="true">/</li>
              <li aria-current="page">{tool.name}</li>
            </ol>
          </nav>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight md:text-5xl">{tool.name}</h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">{tool.intro}</p>

          <section aria-label={tool.name} className="mt-8 rounded-3xl border border-line bg-white p-5 shadow-sm md:p-8">{ui}</section>

          <section className="mt-14" aria-labelledby="how-heading">
            <h2 id="how-heading" className="text-2xl font-extrabold tracking-tight">How to use the {tool.name}</h2>
            <ol className="mt-5 list-decimal space-y-3 pl-6 text-lg leading-relaxed text-slate-700">
              {tool.howTo.map((step) => <li key={step}>{step}</li>)}
            </ol>
          </section>

          <section className="mt-14" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="text-2xl font-extrabold tracking-tight">Frequently asked questions</h2>
            <dl className="mt-5 divide-y divide-line border-y border-line">
              {tool.faqs.map((f) => (
                <div key={f.q} className="py-5">
                  <dt className="text-lg font-bold">{f.q}</dt>
                  <dd className="mt-2 leading-relaxed text-slate-700">{f.a}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      {related.length > 0 && (
        <section className="border-t border-line px-5 py-14" aria-labelledby="rel-heading">
          <div className="mx-auto max-w-6xl">
            <h2 id="rel-heading" className="text-2xl font-extrabold tracking-tight">More free tools</h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((t) => <ToolCard key={t.slug} tool={t} />)}</ul>
          </div>
        </section>
      )}

      <CtaBanner title="Need Help Growing Your Business?" text="Our team can help with SEO, advertising, tracking and automation." label="Explore Our Services" href="/services" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(jsonLd) }} />
    </>
  );
}
