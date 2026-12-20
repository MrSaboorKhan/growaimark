import type { Metadata } from "next";
import { PageHero } from "../../components/PageHero";
import { CtaBanner } from "../../components/CtaBanner";
import { site } from "../../lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about GrowAiMark: our mission, vision and values, and how we combine digital marketing with practical AI automation.",
  alternates: { canonical: "/about" },
};

const values = [
  { title: "Clarity", text: "Plain language, clear plans and no hidden complexity." },
  { title: "Honesty", text: "We only promise what we can deliver and report what actually happened." },
  { title: "Practicality", text: "We choose solutions that solve a real problem for your business." },
  { title: "Continuous improvement", text: "We measure, learn and keep refining." },
];

const different = [
  "Marketing and technology under one roof, so strategy and execution stay connected.",
  "AI used where it helps, with people reviewing work where quality matters.",
  "Websites and tools built with code, so they are fast and fully under your control.",
  "A long-term view: what we build is meant to grow with you.",
];

export default function AboutPage() {
  const founder = site.founder;
  const showFounder = founder.name && founder.bio;

  return (
    <>
      <PageHero
        title="About GrowAiMark"
        text="We help businesses grow through smarter digital marketing, modern technology and intelligent automation."
      />

      <section className="px-5 py-20">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">Our story</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              GrowAiMark was started to bring digital marketing, web development and automation together in one place. Many businesses juggle separate providers for each, which makes it hard to build a consistent strategy.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-muted">
              We combine them so your website, your marketing and your workflows support each other, and we are building a growing set of online tools to make everyday marketing work easier.
            </p>
          </div>
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">Mission</h2>
              <p className="mt-3 text-lg leading-relaxed text-muted">
                To help businesses grow with marketing and technology that is practical, understandable and effective.
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">Vision</h2>
              <p className="mt-3 text-lg leading-relaxed text-muted">
                To become a trusted digital platform offering marketing services, AI-powered automation and useful online tools for individuals, creators, entrepreneurs and businesses worldwide.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-extrabold tracking-tight">Core values</h2>
          <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {values.map((v) => (
              <div key={v.title} className="border-l-4 border-electric pl-5">
                <dt className="text-lg font-bold">{v.title}</dt>
                <dd className="mt-1 text-muted">{v.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="px-5 py-20">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[0.8fr_1.2fr]">
          <h2 className="text-3xl font-extrabold tracking-tight">What makes us different</h2>
          <ul className="space-y-4">
            {different.map((d) => (
              <li key={d} className="rounded-2xl border border-line p-5 text-lg leading-relaxed text-muted">{d}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-navy-950 px-5 py-20 text-white">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-extrabold tracking-tight">Marketing and AI automation, together</h2>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-slate-300">
            Automation is most useful when it supports a clear marketing plan. We look for repetitive work in areas like lead handling, reporting and content production, and automate the parts that save real time, while keeping people in charge of strategy and quality.
          </p>
        </div>
      </section>

      {showFounder && (
        <section className="px-5 py-20">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-3xl font-extrabold tracking-tight">Meet the founder</h2>
            <p className="mt-5 text-xl font-bold">{founder.name}</p>
            {founder.role && <p className="text-muted">{founder.role}</p>}
            <p className="mt-4 text-lg leading-relaxed text-muted">{founder.bio}</p>
          </div>
        </section>
      )}

      <CtaBanner />
    </>
  );
}
