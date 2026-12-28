import { z } from "zod";
import { AFFILIATE_CATEGORIES } from "./affiliate";

const httpsUrl = z.string().trim().max(600).refine((v) => v === "" || /^https:\/\//i.test(v), "Use a full https:// link.");
const imageUrl = z.string().trim().max(500).refine((v) => v === "" || /^https:\/\//i.test(v) || v.startsWith("/"), "Use an https:// link or an uploaded image.");
const listText = (label: string) =>
  z.string().max(1500).default("").refine((v) => v.split("\n").filter((l) => l.trim()).length <= 8 && v.split("\n").every((l) => l.trim().length <= 160), `${label}: up to 8 lines, each under 160 characters.`);

export const productSchema = z
  .object({
    name: z.string().trim().min(2, "Enter the product name.").max(100),
    slug: z.string().trim().toLowerCase().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use only lowercase letters, numbers and single hyphens."),
    brand: z.string().trim().max(100).default(""),
    logoUrl: imageUrl.default(""),
    category: z.enum(AFFILIATE_CATEGORIES, { message: "Choose a category." }),
    shortDescription: z.string().trim().max(300).default(""),
    detailedDescription: z.string().trim().max(3000).default(""),
    features: listText("Key features"),
    pros: listText("Pros"),
    cons: listText("Cons"),
    suitableFor: z.string().trim().max(200).default(""),
    pricingText: z.string().trim().max(300).default(""),
    pricingVerifiedOn: z.string().trim().refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use a date.").default(""),
    websiteUrl: httpsUrl.default(""),
    affiliateUrl: httpsUrl.default(""),
    networkName: z.string().trim().max(100).default(""),
    commissionNote: z.string().trim().max(300).default(""),
    disclosure: z.string().trim().max(300).default(""),
    status: z.enum(["active", "inactive"]),
    showOnBlog: z.boolean().default(false),
    sortOrder: z.number().int().min(0).max(9999).default(0),
  })
  .superRefine((v, ctx) => {
    const add = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (v.status === "active") {
      if (v.shortDescription.length < 20) add("shortDescription", "Write a short description (at least 20 characters) before activating.");
      if (!v.websiteUrl) add("websiteUrl", "The official website link is required for an active product.");
    }
    if (v.logoUrl && v.logoUrl.length < 2) add("logoUrl", "Invalid image.");
  });

export type ProductInput = z.infer<typeof productSchema>;
