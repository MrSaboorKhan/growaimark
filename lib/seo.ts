import type { Metadata } from "next";
import { site } from "./site";

/**
 * Picture shown when a page is shared on WhatsApp, Facebook, LinkedIn and similar.
 * Leave empty until you have chosen one (best size 1200 x 630 px). Example: "/media/3".
 */
export const DEFAULT_OG_IMAGE = "";

/** Title, description, canonical link and social-sharing tags for an ordinary page. */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const fullTitle = `${title} | ${site.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      url: path,
      title: fullTitle,
      description,
      ...(DEFAULT_OG_IMAGE ? { images: [{ url: DEFAULT_OG_IMAGE }] } : {}),
    },
    twitter: { card: "summary_large_image", title: fullTitle, description },
  };
}
