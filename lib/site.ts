// Central site settings. Edit values here; every page reads from this file.
export const site = {
  name: "GrowAiMark",
  url: "https://growaimark.com",
  tagline: "Smarter Marketing. Smarter Automation. Bigger Growth.",
  description:
    "GrowAiMark helps businesses grow through digital marketing, web development, SEO and practical AI automation.",
  // Fill this in to enable the contact form (it opens the visitor's email app with the message ready).
  contactEmail: "saborkhan1026@gmail.com",
  // Optional. Leave empty to hide. Example: "https://www.linkedin.com/company/yourpage"
  social: {
    facebook: "https://web.facebook.com/profile.php?id=61585834945540",
    instagram: "https://www.instagram.com/mrsaboorkhan?knvt=MThpNHY1ZzdhczF1dw%3D%3D&utm_source=qr",
    linkedin: "https://www.linkedin.com/company/growaimark/home/",
    x: "",
    youtube: "https://www.youtube.com/@m_saboorkhan",
  } as Record<string, string>,
  // Optional founder block on the About page. It only shows when both fields are filled.
  founder: { name: "", role: "", bio: "" },
};

export const mainNav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  // Enable these as each phase is built:
  // { href: "/portfolio", label: "Portfolio" },
  // { href: "/blog", label: "Blog" },
  // { href: "/tools", label: "Tools" },
  { href: "/contact", label: "Contact" },
];
