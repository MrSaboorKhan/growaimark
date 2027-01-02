// The list of free tools. A tool appears on the website only when it has an entry here AND a working component.
export type ToolCategory = "SEO Tools" | "Text Tools" | "Social Media Tools" | "Image Tools" | "Marketing Tools" | "AI Tools" | "Productivity Tools";

export type ToolMeta = {
  slug: string;
  name: string;
  category: ToolCategory;
  description: string; // one line for cards
  seoTitle: string;
  metaDescription: string;
  intro: string;
  howTo: string[];
  faqs: { q: string; a: string }[];
  related: string[];
  featured?: boolean;
  appCategory: "BusinessApplication" | "UtilitiesApplication";
};

export const CATEGORY_ORDER: ToolCategory[] = ["SEO Tools", "Text Tools", "Social Media Tools", "Image Tools", "Marketing Tools", "Productivity Tools", "AI Tools"];

const browserNote = "Everything happens in your browser, so your text is never uploaded or stored.";

export const tools: ToolMeta[] = [
  {
    slug: "word-counter",
    name: "Word Counter",
    category: "Text Tools",
    description: "Count words, characters, sentences and paragraphs, and see reading time.",
    seoTitle: "Word Counter: Count Words, Characters and Reading Time",
    metaDescription: "Free online word counter. Paste your text to count words, characters, sentences and paragraphs, and see reading and speaking time. Runs in your browser.",
    intro: `Paste or type your text to see how many words, characters, sentences and paragraphs it has, and how long it takes to read. ${browserNote}`,
    howTo: ["Type or paste your text into the box.", "Read the counts. They update as you type.", "Check the reading and speaking time below the counts.", "Select Clear to start again."],
    faqs: [
      { q: "How does the word counter count words?", a: "It counts groups of characters separated by spaces or line breaks. A hyphenated word such as long-term counts as one word." },
      { q: "How is reading time worked out?", a: "Reading time assumes about 200 words per minute and speaking time about 130 words per minute. These are averages, so your own pace may differ." },
      { q: "Is the sentence count exact?", a: "It is an estimate. The tool counts text that ends with a full stop, question mark or exclamation mark, so abbreviations such as Dr. can add an extra sentence." },
      { q: "Is my text saved or sent anywhere?", a: "No. The counting happens in your browser. Your text is not uploaded or stored." },
    ],
    related: ["character-counter", "keyword-density-checker", "text-case-converter"],
    featured: true,
    appCategory: "UtilitiesApplication",
  },
  {
    slug: "character-counter",
    name: "Character Counter",
    category: "Text Tools",
    description: "Count characters with and without spaces and compare them with common limits.",
    seoTitle: "Character Counter: Count Characters With and Without Spaces",
    metaDescription: "Free character counter. See characters with and without spaces and compare your text with typical limits for X, Instagram, LinkedIn, SMS and Google results.",
    intro: `Count the characters in your text and see how close you are to common limits for social posts, search results and text messages. ${browserNote}`,
    howTo: ["Type or paste your text into the box.", "Read the characters with and without spaces.", "Look at the bars to see how much of each typical limit you have used.", "Shorten or edit your text until it fits."],
    faqs: [
      { q: "Do spaces count as characters?", a: "Yes, in most places. Spaces and line breaks count towards a limit, so this tool shows both totals: with spaces and without spaces." },
      { q: "Why might a platform count differently from this tool?", a: "This tool counts each emoji as one character. Some platforms count emojis, links or special characters differently, so leave a little room." },
      { q: "Are the limits shown here fixed?", a: "No. They are typical values at the time of writing. Platforms change their limits, so confirm the current limit on the platform itself." },
      { q: "Is my text saved or sent anywhere?", a: "No. Everything happens in your browser." },
    ],
    related: ["word-counter", "meta-title-checker", "meta-description-checker"],
    appCategory: "UtilitiesApplication",
  },
  {
    slug: "text-case-converter",
    name: "Text Case Converter",
    category: "Text Tools",
    description: "Change text to uppercase, lowercase, title case, sentence case, camelCase, snake_case and more.",
    seoTitle: "Text Case Converter: Uppercase, Lowercase, Title Case and More",
    metaDescription: "Free text case converter. Change text to UPPERCASE, lowercase, Title Case, Sentence case, camelCase, snake_case, kebab-case and more in one click.",
    intro: `Paste your text and choose a case. The result appears straight away and you can copy it with one click. ${browserNote}`,
    howTo: ["Paste or type your text.", "Choose the case you want.", "Select Copy to copy the result."],
    faqs: [
      { q: "How does Title Case treat short words?", a: "Short words such as and, of, the and to stay in lowercase unless they are the first or last word. Style guides differ slightly, so check the result against the guide you follow." },
      { q: "What is the difference between camelCase and PascalCase?", a: "Both join words without spaces. camelCase starts with a lowercase letter (helloWorld) and PascalCase starts with a capital (HelloWorld)." },
      { q: "Does it work with several lines?", a: "Yes. Each line is converted on its own, so you can paste a list." },
      { q: "Will acronyms such as SEO be kept?", a: "No. Converting to Title Case or Sentence case lowercases the text first, so acronyms may need fixing by hand." },
    ],
    related: ["slug-generator", "word-counter", "hashtag-generator"],
    appCategory: "UtilitiesApplication",
  },
  {
    slug: "slug-generator",
    name: "Slug Generator",
    category: "SEO Tools",
    description: "Turn a title into a clean, SEO-friendly URL slug.",
    seoTitle: "Slug Generator: Create Clean, SEO-Friendly URL Slugs",
    metaDescription: "Free URL slug generator. Turn any title into a short, lowercase, hyphenated slug for your blog posts and pages. Removes accents and symbols. Runs in your browser.",
    intro: `A slug is the last part of a web address, such as /blog/how-to-learn-seo. Type a title to get a clean slug you can paste into your website. ${browserNote}`,
    howTo: ["Type or paste your page or article title.", "Choose hyphens or underscores, and a maximum length if you want one.", "Turn on Remove common words for a shorter slug.", "Copy the slug and paste it into your website."],
    faqs: [
      { q: "What makes a good URL slug?", a: "Short, readable, lowercase and separated by hyphens. It should describe the page so people can tell what it is about from the address." },
      { q: "Hyphens or underscores?", a: "Google recommends hyphens, because they are treated as word separators. Use underscores only if you have a reason to." },
      { q: "Should I change a slug after the page is published?", a: "Avoid it. Changing it breaks old links unless you add a redirect from the old address to the new one." },
      { q: "What happens to letters from other languages?", a: "This tool creates slugs with English letters and numbers. Accents are removed (é becomes e), but letters from scripts such as Urdu or Arabic are dropped." },
    ],
    related: ["meta-title-checker", "text-case-converter", "keyword-density-checker"],
    featured: true,
    appCategory: "BusinessApplication",
  },
  {
    slug: "meta-title-checker",
    name: "Meta Title Checker",
    category: "SEO Tools",
    description: "Check your title tag length and preview how it may look in Google.",
    seoTitle: "Meta Title Checker: Check Title Tag Length and Preview",
    metaDescription: "Free meta title checker. Check your SEO title length and see a preview of how it may appear in Google search results on desktop and mobile.",
    intro: `Your title tag is the clickable headline in search results. Type yours to check its length and see a preview of how it may look. ${browserNote}`,
    howTo: ["Type or paste your title tag.", "Optionally add your page address to complete the preview.", "Check the length message and the preview.", "Edit until the full title is visible and still reads well."],
    faqs: [
      { q: "What is the best length for a title tag?", a: "There is no official limit. Google shows roughly the first 50 to 60 characters, or about 600 pixels on desktop, so long titles may be cut off. Keep your most important words near the start." },
      { q: "Will Google always show my title tag?", a: "No. Google sometimes rewrites titles when it thinks another version describes the page better." },
      { q: "Is the preview exact?", a: "It is an approximation. Search results change, and the width depends on the device and font, so treat it as a guide." },
      { q: "Is my text saved or sent anywhere?", a: "No. Everything happens in your browser." },
    ],
    related: ["meta-description-checker", "slug-generator", "character-counter"],
    featured: true,
    appCategory: "BusinessApplication",
  },
  {
    slug: "meta-description-checker",
    name: "Meta Description Checker",
    category: "SEO Tools",
    description: "Check your meta description length and preview the Google snippet.",
    seoTitle: "Meta Description Checker: Check Length and Preview Your Snippet",
    metaDescription: "Free meta description checker. Check your description length and preview how the snippet may appear in Google search results on desktop and mobile.",
    intro: `A meta description is a short summary of your page that search engines may show under the title. Type yours to check its length and preview it. ${browserNote}`,
    howTo: ["Type or paste your meta description.", "Optionally add a title and page address to complete the preview.", "Check the length message and the preview.", "Edit until the main message appears in full."],
    faqs: [
      { q: "How long should a meta description be?", a: "There is no official limit. Descriptions of roughly 70 to 160 characters usually display in full, while longer ones are often cut off." },
      { q: "Does the meta description help rankings?", a: "Google says it is not a ranking factor. A clear description can still help people decide to click your result." },
      { q: "Will Google always show my description?", a: "No. Google often writes its own snippet from the page content when it thinks that fits the search better." },
      { q: "Is my text saved or sent anywhere?", a: "No. Everything happens in your browser." },
    ],
    related: ["meta-title-checker", "character-counter", "keyword-density-checker"],
    appCategory: "BusinessApplication",
  },
  {
    slug: "keyword-density-checker",
    name: "Keyword Density Checker",
    category: "SEO Tools",
    description: "See which words and phrases you use most, and how often.",
    seoTitle: "Keyword Density Checker: Find Your Most Used Words and Phrases",
    metaDescription: "Free keyword density checker. Paste your article to see the most used words and 2 to 3 word phrases, with counts and percentages, and check a target keyword.",
    intro: `Paste your article to see which words and phrases appear most often, and check how often a keyword you care about appears. ${browserNote}`,
    howTo: ["Paste your text into the box.", "Optionally type a target keyword or phrase to check it.", "Choose single words, 2-word phrases or 3-word phrases.", "Look for words that repeat unnaturally and edit your text."],
    faqs: [
      { q: "How is keyword density calculated?", a: "Density is the number of times a word or phrase appears, divided by the total number of words, multiplied by 100." },
      { q: "What is a good keyword density?", a: "There is no ideal percentage and Google does not use a target. Write naturally for readers. Use this tool to spot words you repeat too often." },
      { q: "Why are common words like the and of left out?", a: "They tell you little, so they are hidden by default. Turn off the option to include them." },
      { q: "Is my text saved or sent anywhere?", a: "No. Everything happens in your browser." },
    ],
    related: ["word-counter", "meta-description-checker", "slug-generator"],
    appCategory: "BusinessApplication",
  },
  {
    slug: "utm-link-builder",
    name: "UTM Link Builder",
    category: "Marketing Tools",
    description: "Add UTM tags to a link so analytics shows where visitors came from.",
    seoTitle: "UTM Link Builder: Create Campaign Tracking Links",
    metaDescription: "Free UTM link builder. Add utm_source, utm_medium and utm_campaign to any web address to track campaigns in Google Analytics. Includes tips to keep your tags clean.",
    intro: `UTM tags are short pieces added to a link so your analytics tool can show which campaign, channel or ad a visit came from. Fill in the fields to build a tracking link. ${browserNote}`,
    howTo: ["Enter the page address you want to send people to.", "Fill in the source (where the link is placed), the medium (the kind of channel) and the campaign name.", "Add term or content if you need them, for example to tell two ads apart.", "Copy the link and use it in your ad, email or post."],
    faqs: [
      { q: "What are UTM parameters?", a: "They are tags such as utm_source, utm_medium and utm_campaign added to the end of a web address. Analytics tools like Google Analytics read them to report where visits came from." },
      { q: "Which fields do I need?", a: "Source, medium and campaign are the usual three. Term (for paid keywords) and content (to tell similar links or ads apart) are optional." },
      { q: "Should I use capital letters?", a: "It is safer to use lowercase everywhere. Analytics tools treat Email and email as two different values, which splits your reports." },
      { q: "Should I add UTM tags to links inside my own website?", a: "No. On internal links they can overwrite the visitor's original source in your reports." },
    ],
    related: ["qr-code-generator", "slug-generator", "hashtag-generator"],
    featured: true,
    appCategory: "BusinessApplication",
  },
  {
    slug: "qr-code-generator",
    name: "QR Code Generator",
    category: "Marketing Tools",
    description: "Create a QR code for a link, text or Wi-Fi network and download it as PNG or SVG.",
    seoTitle: "QR Code Generator: Free QR Codes for Links, Text and Wi-Fi",
    metaDescription: "Free QR code generator. Make a QR code for a website link, text or Wi-Fi network, choose colours and size, and download it as PNG or SVG. No sign-up, no expiry.",
    intro: "Enter a link, some text or your Wi-Fi details to make a QR code you can download and print. The code is created in your browser, so what you enter is not sent to our servers.",
    howTo: ["Choose what the QR code should contain: a link or text, or Wi-Fi details.", "Enter your link, text or network details.", "Adjust the size and colours if you like.", "Download the code as PNG or SVG, then test it with your phone before printing."],
    faqs: [
      { q: "Do these QR codes expire?", a: "No. They hold your link or text directly and do not depend on our website. If the page you link to moves or goes offline, the code will stop working." },
      { q: "Are the codes tracked?", a: "No. These are static codes, so they cannot count scans. If you want to measure visits, send the QR code to a link with UTM tags." },
      { q: "What size should I print?", a: "Make it large enough to scan comfortably, at least about 2 cm (0.8 inch) wide for a nearby scan and bigger for posters. Always test the printed code with a phone first." },
      { q: "Which colours are safe to use?", a: "Use a dark code on a light background with strong contrast. Light colours on light backgrounds, or inverted colours, often fail to scan." },
    ],
    related: ["utm-link-builder", "slug-generator", "hashtag-generator"],
    featured: true,
    appCategory: "UtilitiesApplication",
  },
  {
    slug: "hashtag-generator",
    name: "Hashtag Generator",
    category: "Social Media Tools",
    description: "Turn keywords into ready-to-copy hashtags.",
    seoTitle: "Hashtag Generator: Turn Keywords into Hashtags",
    metaDescription: "Free hashtag generator. Enter keywords or phrases and get clean, ready-to-copy hashtags. Removes spaces and symbols and avoids duplicates. Runs in your browser.",
    intro: `Enter your topics, keywords or short phrases and get tidy hashtags you can copy. The tool formats your words as hashtags. It does not show how popular a hashtag is, because it has no real data on that. ${browserNote}`,
    howTo: ["Type your topics or keywords, one per line or separated by commas.", "Choose CamelCase (#DigitalMarketing) or lowercase (#digitalmarketing).", "Turn on Also add single words if you want a hashtag for each word in a phrase.", "Copy the hashtags and paste them into your post."],
    faqs: [
      { q: "Does this show which hashtags are popular?", a: "No. The tool only formats your own words as hashtags. Check a hashtag's current use on the platform before relying on it." },
      { q: "Why use CamelCase?", a: "Capitals at the start of each word, as in #DigitalMarketing, are easier to read and work better with screen readers." },
      { q: "How many hashtags should I use?", a: "It depends on the platform and changes over time. A small number of relevant hashtags is usually better than using the maximum allowed." },
      { q: "Why was one of my hashtags removed?", a: "Duplicates are removed, and hashtags made only of numbers are left out because they do not work as links." },
    ],
    related: ["text-case-converter", "character-counter", "utm-link-builder"],
    appCategory: "UtilitiesApplication",
  },
];

export const getTool = (slug: string) => tools.find((t) => t.slug === slug);
export const toolsByCategory = (list: ToolMeta[] = tools) =>
  CATEGORY_ORDER.map((category) => ({ category, items: list.filter((t) => t.category === category) })).filter((g) => g.items.length > 0);
