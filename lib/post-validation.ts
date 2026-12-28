import { z } from "zod";

const httpsOrPath = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https:\/\//i.test(v) || v.startsWith("/"), "Use a full https:// link (or a path starting with /).");

export const postSchema = z
  .object({
    title: z.string().trim().min(3, "Title is too short.").max(160, "Title is too long."),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(3, "URL slug is too short.")
      .max(120)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use only lowercase letters, numbers and single hyphens."),
    subtitle: z.string().trim().max(240).default(""),
    excerpt: z.string().trim().max(300, "Short description must be 300 characters or less.").default(""),
    contentMd: z.string().max(200_000, "The article is too long.").default(""),
    takeaways: z.string().max(2000).default(""),
    categoryId: z.number().int().positive("Choose a category."),
    tags: z.array(z.string().trim().min(1).max(40)).max(10).default([]),
    coverUrl: httpsOrPath.default(""),
    coverAlt: z.string().trim().max(200).default(""),
    authorName: z.string().trim().min(2, "Author name is required.").max(80),
    status: z.enum(["draft", "scheduled", "published"]),
    publishedAt: z.number().int().positive().nullable().default(null),
    seoTitle: z.string().trim().max(120).default(""),
    metaDescription: z.string().trim().max(200).default(""),
    canonicalUrl: httpsOrPath.default(""),
    ogImageUrl: httpsOrPath.default(""),
    hasAffiliate: z.boolean().default(false),
    affiliateDisclosure: z.string().trim().max(400).default(""),
    featured: z.boolean().default(false),
    editorPick: z.boolean().default(false),
  })
  .superRefine((v, ctx) => {
    const add = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (v.coverUrl && v.coverAlt.length < 3) add("coverAlt", "Describe the featured image (alt text is required).");
    if (v.status !== "draft") {
      if (v.excerpt.length < 20) add("excerpt", "Write a short description (at least 20 characters) before publishing.");
      if (v.contentMd.trim().length < 100) add("contentMd", "The article needs at least 100 characters before publishing.");
    }
    if (v.status === "scheduled") {
      if (!v.publishedAt) add("publishedAt", "Choose the date and time to publish.");
      else if (v.publishedAt <= Math.floor(Date.now() / 1000)) add("publishedAt", "The scheduled time must be in the future.");
    }
  });

export type PostInput = z.infer<typeof postSchema>;
