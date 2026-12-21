import Link from "next/link";
import { ArrowRight } from "./Icons";

export function CtaBanner({
  title = "Ready to Grow Your Business?",
  text = "Let's build smarter digital experiences and create better opportunities for your business.",
  label = "Get in Touch",
  href = "/contact",
}: {
  title?: string;
  text?: string;
  label?: string;
  href?: string;
}) {
  return (
    <section className="px-5 py-20">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-navy-900 px-8 py-14 text-center md:px-16">
        <div aria-hidden="true" className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-grape/30 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-electric/30 blur-3xl" />
        <div className="relative">
          <h2 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight text-white md:text-4xl">{title}</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-300">{text}</p>
          <Link
            href={href}
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-bold text-navy-900 transition-colors hover:bg-aqua"
          >
            {label}
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
