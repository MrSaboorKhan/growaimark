import Link from "next/link";
import type { Metadata } from "next";
import { PageHero } from "../../components/PageHero";
import { CtaBanner } from "../../components/CtaBanner";
import { ServiceIcon, CheckIcon, ArrowRight } from "../../components/Icons";
import { services } from "../../lib/services";
import { site } from "../../lib/site";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Website development, SEO, social media, paid advertising, content marketing, marketing strategy and AI automation services from GrowAiMark.",
  alternates: { canonical: "/services" },
};

const servicesJsonLd = {
  "@context": "https://schema.org",
  "@graph": services.map((s) => ({
    "@type": "Service",
    name: s.title,
    description: s.description,
    provider: { "@type": "Organization", name: site.name, url: site.url },
    url: `${site.url}/services#${s.slug}`,
  })),
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        title="Services"
        text="Marketing, web and automation services that work together. Choose what you need now and add more as you grow."
      />

      <div className="mx-auto max-w-6xl px-5 py-16">
        <nav aria-label="Jump to a service" className="flex flex-wrap gap-2">
          {services.map((s) => (
            <a key={s.slug} href={`#${s.slug}`} className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-navy-800 hover:border-electric">
              {s.title}
            </a>
          ))}
        </nav>

        <div className="mt-14 space-y-8">
          {services.map((s) => (
            <section key={s.slug} id={s.slug} className="scroll-mt-24 rounded-3xl border border-line p-7 md:p-10">
              <div className="flex items-start gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-navy-900 text-aqua">
                  <ServiceIcon name={s.icon} className="h-7 w-7" />
                </span>
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">{s.title}</h2>
                  <p className="mt-3 max-w-3xl text-lg leading-relaxed text-muted">{s.description}</p>
                </div>
              </div>

              <div className="mt-8 grid gap-8 md:grid-cols-2">
                <div>
                  <h3 className="font-bold">What you get</h3>
                  <ul className="mt-4 space-y-3">
                    {s.benefits.map((b) => (
                      <li key={b} className="flex gap-3 text-muted">
                        <CheckIcon className="mt-1 h-5 w-5 shrink-0 text-electric" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-bold">How it works</h3>
                  <ol className="mt-4 space-y-3">
                    {s.process.map((p, i) => (
                      <li key={p} className="flex items-center gap-3 text-muted">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-surface text-sm font-bold text-navy-800">{i + 1}</span>
                        {p}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <Link
                href="/contact"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-electric px-5 py-3 font-bold text-white transition-colors hover:bg-blue-600"
              >
                Ask about {s.title.toLowerCase()}
                <ArrowRight className="h-5 w-5" />
              </Link>
            </section>
          ))}
        </div>
      </div>

      <CtaBanner title="Not sure which service you need?" text="Tell us about your business and we will suggest a sensible place to start." />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(servicesJsonLd) }} />
    </>
  );
}
