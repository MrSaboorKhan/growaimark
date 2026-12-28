export const AFFILIATE_CATEGORIES = [
  "SEO Software",
  "Email Marketing",
  "AI Marketing Tools",
  "Website Hosting",
  "Analytics Tools",
  "Landing Page Builders",
  "Marketing Automation",
  "Social Media Tools",
] as const;

export const DEFAULT_DISCLOSURE =
  "Disclosure: Some links in this article are affiliate links. If you purchase through them, GrowAiMark may earn a commission at no extra cost to you.";

/** Splits a "one item per line" text box into a clean list. */
export function lines(text: string | null | undefined, max = 8): string[] {
  return (text ?? "").split("\n").map((l) => l.trim()).filter(Boolean).slice(0, max);
}

export function formatVerified(date: string | null | undefined): string {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

export type ProductView = {
  id: number;
  slug: string;
  name: string;
  brand: string | null;
  logoUrl: string | null;
  category: string;
  shortDescription: string;
  detailedDescription: string | null;
  features: string | null;
  pros: string | null;
  cons: string | null;
  suitableFor: string | null;
  pricingText: string | null;
  pricingVerifiedOn: string | null;
  disclosure: string | null;
};
