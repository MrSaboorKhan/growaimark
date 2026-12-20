import type { Metadata } from "next";
import { PageHero } from "../../components/PageHero";
import { ContactForm } from "../../components/ContactForm";
import { site } from "../../lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with GrowAiMark about digital marketing, web development or AI automation for your business.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHero title="Get in touch" text="Tell us about your business and what you want to achieve. We will reply with the best next step." />
      <section className="px-5 py-16">
        <div className="mx-auto grid max-w-6xl gap-14 md:grid-cols-[1.2fr_0.8fr]">
          <ContactForm />
          <aside className="h-fit rounded-3xl bg-surface p-8">
            <h2 className="text-xl font-extrabold">What happens next</h2>
            <ol className="mt-5 space-y-4 text-muted">
              <li>You send us a message with a few details.</li>
              <li>We review it and reply with questions or a suggested approach.</li>
              <li>If it is a fit, we agree on scope and timeline before any work starts.</li>
            </ol>
            {site.contactEmail && (
              <p className="mt-8 text-muted">
                Prefer email? Write to{" "}
                <a className="font-bold text-electric hover:underline" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
              </p>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
