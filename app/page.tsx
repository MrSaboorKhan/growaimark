import Link from "next/link";
import type { Metadata } from "next";
import { HeroVisual } from "../components/HeroVisual";
import { CtaBanner } from "../components/CtaBanner";
import { ServiceIcon, ArrowRight, CheckIcon } from "../components/Icons";
import { services } from "../lib/services";
import { getDb } from "../lib/db";
import { getLatestPosts } from "../lib/blog";
import { getEnabledTools } from "../lib/tools/data";
import { ToolCard } from "../components/tools/ToolCard";
import { PostCard } from "../components/blog/PostCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "GrowAiMark | Digital Marketing, Web Development & AI Automation" },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "GrowAiMark",
    url: "/",
    title: "GrowAiMark | Digital Marketing, Web Development & AI Automation",
    description: "GrowAiMark helps businesses grow through digital marketing, web development, SEO and practical AI automation.",
  },
};

const disciplines = ["Digital marketing", "Web development", "SEO", "Social media growth", "AI automation", "Online productivity tools"];

const reasons = [
  { title: "Strategy-focused solutions", text: "Every project starts with your goals, so the work has a clear purpose." },
  { title: "Modern technology", text: "We build with current tools that are fast, secure and easy to extend." },
  { title: "Data-driven marketing", text: "Decisions are based on what the numbers show, not guesswork." },
  { title: "Practical automation", text: "We automate tasks that genuinely save time and leave the rest to people." },
  { title: "User-focused approach", text: "We design for the people who will use your site and tools every day." },
  { title: "Scalable solutions", text: "What we build today is structured to grow with your business." },
];

const steps = [
  { title: "Understand", text: "We learn your business, audience and goals." },
  { title: "Plan", text: "We map out channels, priorities and a realistic timeline." },
  { title: "Create", text: "We design, write and build what the plan calls for." },
  { title: "Optimize", text: "We measure results and refine what we launched." },
  { title: "Grow", text: "We scale what works and keep improving." },
];

export default async function HomePage() {
  const latest = await getLatestPosts(getDb(), 3);
  let featuredTools: Awaited<ReturnType<typeof getEnabledTools>> = [];
  try {
    featuredTools = (await getEnabledTools(getDb())).filter((t) => t.featured).slice(0, 4);
  } catch { /* the homepage works without the tools section */ }
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950">
        <div aria-hidden="true" className="absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-electric/25 blur-3xl" />
        <div aria-hidden="true" className="absolute -right-32 top-20 h-[26rem] w-[26rem] rounded-full bg-grape/25 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-[1.05fr_0.95fr] md:py-24">
          <div>
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-white md:text-6xl">
              Grow Your Business with Smarter Marketing &amp; AI Automation
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">
              From powerful digital marketing strategies to intelligent automation solutions, GrowAiMark helps businesses save time, reach more customers, and achieve sustainable growth.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link href="/services" className="inline-flex items-center gap-2 rounded-xl bg-electric px-6 py-3.5 font-bold text-white transition-colors hover:bg-blue-500">
                Explore Our Services
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link href="/tools" className="inline-flex items-center rounded-xl border border-white/25 px-6 py-3.5 font-bold text-white transition-colors hover:bg-white/10">
                Explore Free Tools
              </Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-md md:max-w-none">
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* Brand introduction */}
      <section className="px-5 py-20">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">One team for marketing, technology and automation</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              GrowAiMark brings the parts of digital growth together so they work as one system instead of separate projects. You get a strategy, the website and content to support it, and the automation to keep it running.
            </p>
          </div>
          <ul className="flex flex-wrap gap-3">
            {disciplines.map((d) => (
              <li key={d} className="rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-navy-800">
                {d}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Services overview */}
      <section className="bg-surface px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="max-w-2xl text-3xl font-extrabold tracking-tight md:text-4xl">Services built around your growth</h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">Pick one service or combine several. Each one is planned around your goals.</p>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s) => (
              <li key={s.slug} className="flex flex-col rounded-2xl border border-line bg-white p-6">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-navy-900 text-aqua">
                  <ServiceIcon name={s.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-bold leading-snug">{s.title}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{s.short}</p>
                <Link href={`/services#${s.slug}`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-electric hover:underline">
                  Learn more <ArrowRight className="h-4 w-4" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Why choose */}
      <section className="px-5 py-20">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">Why choose GrowAiMark</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              We keep things clear: a defined plan, modern tools and honest reporting.
            </p>
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {reasons.map((r) => (
              <li key={r.title} className="flex gap-4 py-5">
                <CheckIcon className="mt-1 h-5 w-5 shrink-0 text-electric" />
                <div>
                  <h3 className="font-bold">{r.title}</h3>
                  <p className="mt-1 text-muted">{r.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Process */}
      <section className="bg-navy-950 px-5 py-20 text-white">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">How we work</h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-5">
            {steps.map((s, i) => (
              <li key={s.title} className="relative border-t-2 border-electric/60 pt-5">
                <span className="text-sm font-bold text-aqua">Step {i + 1}</span>
                <h3 className="mt-2 text-xl font-extrabold">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-300">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Free tools preview: only the tools that exist and are switched on. */}
      {featuredTools.length > 0 && (
        <section className="bg-surface px-5 py-20" aria-labelledby="tools-heading">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="tools-heading" className="max-w-2xl text-3xl font-extrabold tracking-tight md:text-4xl">Powerful Online Tools to Make Your Work Easier</h2>
              <Link href="/tools" className="inline-flex items-center gap-1.5 font-bold text-electric hover:underline">
                All free tools <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{featuredTools.map((t) => <ToolCard key={t.slug} tool={t} />)}</ul>
          </div>
        </section>
      )}

      {/* Latest blog articles: only shown when there are published articles. */}
      {latest.length > 0 && (
        <section className="px-5 py-20" aria-labelledby="latest-heading">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="latest-heading" className="text-3xl font-extrabold tracking-tight md:text-4xl">Latest from the blog</h2>
              <Link href="/blog" className="inline-flex items-center gap-1.5 font-bold text-electric hover:underline">
                View all articles <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {latest.map((p) => <PostCard key={p.id} post={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* Portfolio and Tools preview are added when there is real content to show. */}

      <CtaBanner />
    </>
  );
}
