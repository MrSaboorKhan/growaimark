import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "../../components/LegalPage";
import { legalEmail, legalUpdated } from "../../lib/legal";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The terms for using the GrowAiMark website and how our services are agreed.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      updated={legalUpdated}
      intro={
        <p>
          These terms apply when you use the GrowAiMark website. By using the website, you agree to them. If you do not agree, please do not use the site.
        </p>
      }
    >
      <LegalSection title="About This Website">
        <p>This website describes the digital marketing, web development and AI automation services offered by GrowAiMark. We may change, add or remove pages, services and information at any time.</p>
      </LegalSection>

      <LegalSection title="Using the Website">
        <p>Please use the website lawfully and fairly. You must not:</p>
        <ul>
          <li>send spam or false information through the contact form;</li>
          <li>try to disrupt the website or its security; or</li>
          <li>try to access areas of the website that are not meant for you.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Our Services">
        <p>Information on this website is general and is not a binding offer. When you ask us to work with you, we agree the scope, timeline and price with you before any work starts. Those details are what apply to the work, not the general descriptions on this site.</p>
      </LegalSection>

      <LegalSection title="No Guarantee of Results">
        <p>Marketing results depend on many factors outside our control. We do not guarantee specific search rankings, traffic, leads or sales.</p>
      </LegalSection>

      <LegalSection title="Content and Ownership">
        <p>The content, design and logo on this website belong to GrowAiMark or its licensors. Please do not copy or reuse them without our permission. Ownership of work we create for you is agreed in writing as part of your project.</p>
      </LegalSection>

      <LegalSection title="Third-Party Links and Services">
        <p>The website may link to or rely on services run by other companies. We do not control them and are not responsible for their content or practices. See our <Link className="font-semibold text-electric hover:underline" href="/privacy">Privacy Policy</Link> for the services we use.</p>
      </LegalSection>

      <LegalSection title="Website Availability">
        <p>We try to keep the website accurate and available, but we provide it as it is. We cannot promise that it will always be uninterrupted or free of errors.</p>
      </LegalSection>

      <LegalSection title="Changes to These Terms">
        <p>We may update these terms from time to time. The date at the top shows when they were last changed. Continuing to use the website after a change means you accept the updated terms.</p>
      </LegalSection>

      <LegalSection title="Contact Us">
        <p>Questions about these terms? Email <a className="font-semibold text-electric hover:underline" href={`mailto:${legalEmail}`}>{legalEmail}</a>.</p>
        <p>This page is a plain-language summary and not legal advice.</p>
      </LegalSection>
    </LegalPage>
  );
}
