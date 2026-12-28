import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "../../components/LegalPage";
import { DEFAULT_DISCLOSURE } from "../../lib/affiliate";
import { legalEmail, legalUpdated } from "../../lib/legal";

export const metadata: Metadata = {
  title: "Affiliate Disclosure",
  description: "How GrowAiMark uses affiliate links and how they relate to our articles.",
  alternates: { canonical: "/affiliate-disclosure" },
};

export default function AffiliateDisclosurePage() {
  return (
    <LegalPage
      title="Affiliate Disclosure"
      updated={legalUpdated}
      intro={<p>{DEFAULT_DISCLOSURE.replace("in this article", "on this website")}</p>}
    >
      <LegalSection title="What is an affiliate link?">
        <p>An affiliate link is a special link to another company&apos;s website. If you buy something after clicking it, that company may pay us a commission. The price you pay does not go up because of this.</p>
      </LegalSection>

      <LegalSection title="How we show affiliate links">
        <ul>
          <li>Articles that contain affiliate links show a disclosure near the top, before the recommendations.</li>
          <li>Recommended tools are shown in clearly marked cards and comparison tables, and their buttons are labelled &quot;Visit Website&quot;.</li>
          <li>Affiliate links are marked as sponsored in the page code, as search engines ask.</li>
          <li>If we ever publish sponsored content, it will be clearly labelled as sponsored.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Prices and details">
        <p>Prices, plans and features can change. Where we show a price, we show the date we checked it. Please confirm current details on the company&apos;s own website before you buy.</p>
      </LegalSection>

      <LegalSection title="Clicks and privacy">
        <p>We count how many times each recommended-tool button is clicked. This count does not include your IP address or personal details. See our <Link className="font-semibold text-electric hover:underline" href="/privacy">Privacy Policy</Link> for more.</p>
      </LegalSection>

      <LegalSection title="Questions">
        <p>If you have a question about this page, email <a className="font-semibold text-electric hover:underline" href={`mailto:${legalEmail}`}>{legalEmail}</a>. This page is a plain-language summary and not legal advice.</p>
      </LegalSection>
    </LegalPage>
  );
}
