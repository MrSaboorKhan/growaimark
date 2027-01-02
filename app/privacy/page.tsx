import { pageMetadata } from "../../lib/seo";
import { LegalPage, LegalSection } from "../../components/LegalPage";
import { legalEmail, legalUpdated } from "../../lib/legal";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How GrowAiMark collects, uses and protects the information you share when you visit this website or contact us.",
  path: "/privacy",
});

export default function PrivacyPage() {
  const mail = <a className="font-semibold text-electric hover:underline" href={`mailto:${legalEmail}`}>{legalEmail}</a>;

  return (
    <LegalPage
      title="Privacy Policy"
      updated={legalUpdated}
      intro={
        <>
          <p>
            This policy explains what information GrowAiMark collects when you use this website or contact us, how we use it, and what choices you have. We have kept it short and in plain language.
          </p>
        </>
      }
    >
      <LegalSection title="What Information We Collect">
        <p><strong>Information you give us.</strong> When you use the contact form, we receive the details you enter: your name, email address, business name (optional), the service you are interested in, and your message.</p>
        <p><strong>Technical information.</strong> With each contact form message, we also store a description of your browser and device (the user agent) and a scrambled version (a hash) of your IP address. We use these only to prevent spam and abuse. We do not save your IP address in readable form in our database.</p>
        <p><strong>Recommended-tool clicks.</strong> When you click a &quot;Visit Website&quot; button for a recommended tool, we record that a click happened: which tool, which article, and when. We do not save your IP address or any personal details with this record.</p>
        <p><strong>Free tools.</strong> Text, links and other details you enter into our free tools are processed in your browser and are not sent to our servers. We count how many times each tool is used, as a plain number per tool per day, with no personal details.</p>
        <p><strong>Cookies.</strong> This website does not use advertising or analytics cookies.</p>
      </LegalSection>

      <LegalSection title="How We Use Your Information">
        <p>We use the information you send us to:</p>
        <ul>
          <li>read your message and reply to you;</li>
          <li>understand which service you are interested in;</li>
          <li>deliver the work you ask us to do; and</li>
          <li>protect the website from spam and misuse.</li>
        </ul>
        <p>We do not sell your information. We do not share it with others, except for the service providers listed below that we need to run the website.</p>
      </LegalSection>

      <LegalSection title="WhatsApp and Email Communication">
        <p>You can also contact us by email or WhatsApp. If you do, your messages and contact details are handled by those services under their own privacy terms. We use what you send only to reply to you and to deliver the work you ask for.</p>
        <p>Please do not send passwords or payment card details by email, WhatsApp or the contact form.</p>
      </LegalSection>

      <LegalSection title="Third-Party Services">
        <ul>
          <li><strong>Cloudflare.</strong> The website is delivered through Cloudflare, and the messages sent through the contact form are stored in a Cloudflare database. Cloudflare may process technical data such as your IP address to deliver pages and protect the site.</li>
          <li><strong>Google Fonts.</strong> Pages load fonts from Google Fonts. Google may receive technical data such as your IP address and browser details when the fonts are loaded.</li>
          <li><strong>Affiliate partners.</strong> Some recommended tools link to the websites of companies we have an affiliate arrangement with. After you click, that company&apos;s own privacy policy applies, and it may use cookies to record that you came from our site. That is how affiliate commissions are tracked.</li>
          <li><strong>Email and WhatsApp.</strong> If you contact us this way, the provider of that service handles your message as described above.</li>
        </ul>
        <p>These services have their own privacy policies, which we do not control.</p>
      </LegalSection>

      <LegalSection title="Client Data and Account Access">
        <p>When we work together, we ask for view access to your ad and analytics accounts, never your passwords. You can remove that access at any time. We do not share your data with others.</p>
      </LegalSection>

      <LegalSection title="How Long We Keep Your Information">
        <p>We have not set a fixed time limit for deleting contact messages. We keep them for as long as we need them to reply to you and to work with you. You can ask us to delete your messages at any time (see below).</p>
      </LegalSection>

      <LegalSection title="Your Privacy Rights">
        <p>Depending on where you live, local law may give you rights over your personal information, such as asking what we hold about you, asking us to correct it, or asking us to delete it.</p>
        <p>To make a request, email us at {mail}. We will review your request and reply to you.</p>
      </LegalSection>

      <LegalSection title="Your Choices and Data Deletion">
        <p>You decide what to send us, and you can contact us by email instead of using the form.</p>
        <p>To ask us to delete the messages you have sent, email {mail}. Please write from the email address you used, so we can find your messages. You can also remove our access to your ad and analytics accounts at any time.</p>
      </LegalSection>

      <LegalSection title="Contact Us">
        <p>If you have a question about this policy or about your information, email {mail}.</p>
        <p>We may update this page from time to time. The date at the top shows when it was last changed. This page is a plain-language summary and not legal advice.</p>
      </LegalSection>
    </LegalPage>
  );
}
