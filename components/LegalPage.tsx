import type { ReactNode } from "react";

export function LegalPage({
  title,
  updated,
  intro,
  children,
}: {
  title: string;
  updated: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="bg-white px-5 pb-24 pt-14 md:pt-20">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-ink md:text-5xl">{title}</h1>
        <p className="mt-3 text-sm font-semibold text-muted">Last updated: {updated}</p>
        <div className="mt-8 space-y-4 text-lg leading-relaxed text-slate-700">{intro}</div>
        <div className="mt-6 divide-y divide-line">{children}</div>
      </div>
    </article>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="py-9">
      <h2 className="text-2xl font-bold tracking-tight text-ink">{title}</h2>
      <div className="mt-4 space-y-4 text-lg leading-relaxed text-slate-700 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
        {children}
      </div>
    </section>
  );
}
