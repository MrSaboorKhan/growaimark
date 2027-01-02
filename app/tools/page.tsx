import { CtaBanner } from "../../components/CtaBanner";
import { ToolCard } from "../../components/tools/ToolCard";
import { getDb } from "../../lib/db";
import { getEnabledTools } from "../../lib/tools/data";
import { toolsByCategory } from "../../lib/tools/registry";
import { pageMetadata } from "../../lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Free Online Tools",
  description: "Free online tools for marketers and website owners: word counter, slug generator, meta tag checkers, UTM link builder, QR code generator and more. No sign-up.",
  path: "/tools",
});

export default async function ToolsPage() {
  const groups = toolsByCategory(await getEnabledTools(getDb()));
  return (
    <>
      <section className="border-b border-line bg-white px-5 pb-10 pt-14 md:pt-20">
        <div className="mx-auto max-w-6xl">
          <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight md:text-5xl">Powerful Online Tools to Make Your Work Easier</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">Free tools for marketers, writers and website owners. No sign-up. The tools run in your browser, so what you type or paste is not uploaded.</p>
          {groups.length > 1 && (
            <nav aria-label="Tool categories" className="mt-6 flex flex-wrap gap-2">
              {groups.map((g) => <a key={g.category} href={`#${g.category.toLowerCase().replace(/\s+/g, "-")}`} className="rounded-full bg-surface px-4 py-2 text-sm font-semibold text-navy-800 hover:bg-slate-200">{g.category}</a>)}
            </nav>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-14 px-5 py-14">
        {groups.length === 0 && <p className="rounded-2xl bg-surface p-8 text-center text-muted">Our tools are being updated. Please check back soon.</p>}
        {groups.map((g) => (
          <section key={g.category} id={g.category.toLowerCase().replace(/\s+/g, "-")} aria-labelledby={`h-${g.category}`} className="scroll-mt-24">
            <h2 id={`h-${g.category}`} className="text-2xl font-extrabold tracking-tight">{g.category}</h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{g.items.map((t) => <ToolCard key={t.slug} tool={t} />)}</ul>
          </section>
        ))}
      </div>

      <CtaBanner title="Need More Than a Tool?" text="If you want help with your marketing, tracking or website, we are happy to talk." label="Explore Our Services" href="/services" />
    </>
  );
}
