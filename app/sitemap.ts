import type { MetadataRoute } from "next";
import { site } from "../lib/site";
import { getDb } from "../lib/db";
import { listAllForSitemap } from "../lib/blog";
import { getEnabledTools } from "../lib/tools/data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/about", "/services", "/blog", "/tools", "/contact", "/privacy", "/terms", "/affiliate-disclosure", "/editorial-guidelines"].map((p) => ({
    url: `${site.url}${p}`,
    changeFrequency: "monthly" as const,
    priority: p === "" ? 1 : p === "/privacy" || p === "/terms" || p === "/affiliate-disclosure" || p === "/editorial-guidelines" ? 0.3 : 0.8,
  }));

  let posts: MetadataRoute.Sitemap = [];
  try {
    const rows = await listAllForSitemap(getDb());
    posts = rows.map((r) => ({
      url: `${site.url}/blog/${r.slug}`,
      lastModified: new Date(r.updatedAt * 1000),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));
  } catch (error) {
    console.error("sitemap: could not load posts", error);
  }
  let toolPages: MetadataRoute.Sitemap = [];
  try {
    toolPages = (await getEnabledTools(getDb())).map((t) => ({ url: `${site.url}/tools/${t.slug}`, changeFrequency: "monthly" as const, priority: 0.7 }));
  } catch (error) {
    console.error("sitemap: could not load tools", error);
  }
  return [...pages, ...toolPages, ...posts];
}
