import type { NextConfig } from "next";

/**
 * Old addresses from the previous growaimark.com site, sent permanently (301) to their new homes.
 * This keeps old links and old search results working instead of showing "page not found".
 * The two article redirects only work after those articles have been imported into the new blog.
 */
const oldSiteRedirects = [
  { source: "/index.html", destination: "/" },
  { source: "/services.html", destination: "/services" },
  { source: "/privacy.html", destination: "/privacy" },
  { source: "/blog.html", destination: "/blog" },
  { source: "/blog-seo.html", destination: "/blog?category=seo" },
  { source: "/blog-ads.html", destination: "/blog?category=conversion-tracking" },
  { source: "/blog-social-media.html", destination: "/blog" },
  { source: "/how-to-set-up-a-google-business-profile.html", destination: "/blog/how-to-set-up-a-google-business-profile" },
  { source: "/how-to-track-calls-and-whatsapp-clicks-from-your-ads.html", destination: "/blog/how-to-track-calls-and-whatsapp-clicks-from-your-ads" },
  { source: "/learn-digital-marketing.html", destination: "/blog/how-to-learn-digital-marketing" },
  { source: "/blog/learn-digital-marketing", destination: "/blog/how-to-learn-digital-marketing" },
];

const nextConfig: NextConfig = {
  async redirects() {
    return oldSiteRedirects.map((r) => ({ ...r, permanent: true }));
  },
};

export default nextConfig;
