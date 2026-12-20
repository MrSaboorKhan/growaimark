export type IconName =
  | "web" | "seo" | "social" | "megaphone" | "target" | "content" | "strategy" | "ai";

export type Service = {
  slug: string;
  title: string;
  icon: IconName;
  short: string;
  description: string;
  benefits: string[];
  process: string[];
};

export const services: Service[] = [
  {
    slug: "website-development",
    title: "Website Development",
    icon: "web",
    short: "Fast, responsive websites built around what your business needs to achieve.",
    description:
      "We design and code websites that load quickly, work on every screen and make it easy for visitors to take the next step. Every build is planned around your goals, not a generic template.",
    benefits: [
      "Responsive layouts for mobile, tablet and desktop",
      "Clean code that is fast and easy to maintain",
      "Search-friendly structure from day one",
      "Content you can update without a developer",
    ],
    process: ["Discovery and goals", "Structure and design", "Build and test", "Launch and handover"],
  },
  {
    slug: "seo-services",
    title: "Search Engine Optimization",
    icon: "seo",
    short: "Technical, on-page and content SEO that improves how you appear in search.",
    description:
      "We improve the technical health of your site, the way pages are written and structured, and the content that answers what your customers search for.",
    benefits: [
      "Technical SEO audit and fixes",
      "Keyword research and page-level optimization",
      "Content recommendations based on search intent",
      "Clear reporting you can understand",
    ],
    process: ["Audit", "Keyword and page plan", "Implementation", "Monitor and refine"],
  },
  {
    slug: "social-media-management",
    title: "Social Media Management",
    icon: "social",
    short: "Consistent content planning, publishing and community engagement.",
    description:
      "We plan your content calendar, create and schedule posts, and keep conversations with your audience active so your channels stay consistent.",
    benefits: [
      "Content calendar built around your brand",
      "Consistent publishing across platforms",
      "Audience engagement and replies",
      "Regular performance summaries",
    ],
    process: ["Brand and audience review", "Content calendar", "Publish and engage", "Review results"],
  },
  {
    slug: "social-media-marketing",
    title: "Social Media Marketing",
    icon: "megaphone",
    short: "Campaigns that put the right message in front of the right people.",
    description:
      "We turn social platforms into a growth channel with campaign ideas, creative direction and audience targeting that match your business goals.",
    benefits: [
      "Campaign planning for specific goals",
      "Creative direction for posts and ads",
      "Audience targeting and testing",
      "Learnings carried into the next campaign",
    ],
    process: ["Goal setting", "Campaign concept", "Launch", "Measure and improve"],
  },
  {
    slug: "paid-advertising",
    title: "Paid Advertising",
    icon: "target",
    short: "Campaign setup, optimization and reporting across ad platforms.",
    description:
      "We set up and manage paid campaigns with clear targets, tracking that works, and regular optimization so your budget is used deliberately.",
    benefits: [
      "Campaign strategy and structure",
      "Conversion tracking setup",
      "Ongoing optimization",
      "Transparent reporting",
    ],
    process: ["Strategy and budget", "Account and tracking setup", "Launch", "Optimize and report"],
  },
  {
    slug: "content-marketing",
    title: "Content Marketing",
    icon: "content",
    short: "Content strategy, blog writing and distribution that builds trust.",
    description:
      "We plan and produce content that answers real questions from your customers, then optimize and distribute it so it gets found.",
    benefits: [
      "Content strategy tied to business goals",
      "Blog articles written for readers and search",
      "Optimization of existing content",
      "Distribution across your channels",
    ],
    process: ["Topic research", "Content plan", "Write and optimize", "Publish and distribute"],
  },
  {
    slug: "digital-marketing-strategy",
    title: "Digital Marketing Strategy",
    icon: "strategy",
    short: "A clear plan that connects your channels, budget and goals.",
    description:
      "We review where you are today and build a practical roadmap that shows which channels to use, in what order, and how to measure progress.",
    benefits: [
      "Review of your current marketing",
      "Channel priorities that fit your budget",
      "A realistic roadmap with milestones",
      "Measurement plan so progress is visible",
    ],
    process: ["Review", "Opportunity mapping", "Roadmap", "Support during rollout"],
  },
  {
    slug: "ai-automation",
    title: "AI Automation Services",
    icon: "ai",
    short: "Practical workflows that remove repetitive work from your day.",
    description:
      "We look for repetitive tasks in your marketing and operations and build automated workflows, using AI where it genuinely helps, so your team can focus on higher-value work.",
    benefits: [
      "Workflow review to find what is worth automating",
      "Automations for lead handling, reporting and content tasks",
      "Human review where quality matters",
      "Documentation so your team can use the result",
    ],
    process: ["Map current workflow", "Choose what to automate", "Build and test", "Train and support"],
  },
];
