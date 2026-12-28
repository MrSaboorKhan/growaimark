import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "../../components/LegalPage";
import { legalEmail, legalUpdated } from "../../lib/legal";

export const metadata: Metadata = {
  title: "Editorial Guidelines",
  description: "The standards GrowAiMark follows when it writes and publishes articles.",
  alternates: { canonical: "/editorial-guidelines" },
};

export default function EditorialGuidelinesPage() {
  const link = "font-semibold text-electric hover:underline";
  return (
    <LegalPage
      title="Editorial Guidelines"
      updated={legalUpdated}
      intro={<p>The GrowAiMark blog publishes practical guides on digital marketing, advertising, SEO, tracking and marketing tools. This page explains the standards we set for our articles.</p>}
    >
      <LegalSection title="What we publish">
        <p>Our articles are written to help business owners, marketers and beginners understand a topic and decide what to do next. Each article shows its author, its publication date and, where it has been changed in a meaningful way, an updated date.</p>
      </LegalSection>

      <LegalSection title="Honest content">
        <p>We do not publish fake reviews, invented personal experience, made-up customer testimonials or invented results. If an article describes a result, it is one we can support.</p>
      </LegalSection>

      <LegalSection title="Facts, prices and platform rules">
        <p>Advertising platforms, software and prices change often. Where we show a price for a tool, we show the date we checked it. Where an article depends on a platform rule or policy, readers should confirm the current version on the platform&apos;s own website.</p>
      </LegalSection>

      <LegalSection title="Editorial content, affiliate links and advertising">
        <p>We keep these separate and label them:</p>
        <ul>
          <li><strong>Editorial content</strong> is the article itself.</li>
          <li><strong>Affiliate recommendations</strong> are marked and come with a disclosure. See our <Link className={link} href="/affiliate-disclosure">Affiliate Disclosure</Link>.</li>
          <li><strong>Sponsored content</strong>, if we ever publish it, will be clearly labelled as sponsored.</li>
          <li><strong>Advertisements</strong>, if we show them, will be labelled &quot;Advertisement&quot; and kept apart from the article text.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Corrections">
        <p>If you find a mistake in an article, please tell us. We will review it and correct it where it is wrong. Email <a className={link} href={`mailto:${legalEmail}`}>{legalEmail}</a>.</p>
      </LegalSection>

      <LegalSection title="Questions">
        <p>You can learn more about who we are on our <Link className={link} href="/about">About page</Link>, or <Link className={link} href="/contact">contact us</Link>.</p>
      </LegalSection>
    </LegalPage>
  );
}
