// Articles can contain {{product:slug}} and {{compare:slug1,slug2,...}} on a line of their own.
export type ShortCode = { type: "product" | "compare"; slugs: string[] };

const LINE = /^\{\{(product|compare):([a-z0-9-]+(?:,[a-z0-9-]+){0,5})\}\}[ \t]*$/gm;
const PLACEHOLDER = /<p>@@SC(\d+)@@<\/p>/g;

/** Replaces each shortcode line with a placeholder paragraph so the Markdown renderer can run once. */
export function extractShortcodes(md: string): { md: string; codes: ShortCode[] } {
  const codes: ShortCode[] = [];
  const out = md.replace(LINE, (_all, type: "product" | "compare", list: string) => {
    const slugs = list.split(",");
    if (type === "product" && slugs.length !== 1) return _all;
    if (type === "compare" && slugs.length < 2) return _all;
    codes.push({ type, slugs });
    return `\n\n@@SC${codes.length - 1}@@\n\n`;
  });
  return { md: out, codes };
}

export type Segment = { kind: "html"; html: string } | { kind: "code"; index: number };

export function splitHtml(html: string): Segment[] {
  const segments: Segment[] = [];
  let last = 0;
  for (const m of html.matchAll(PLACEHOLDER)) {
    if (m.index! > last) segments.push({ kind: "html", html: html.slice(last, m.index) });
    segments.push({ kind: "code", index: Number(m[1]) });
    last = m.index! + m[0].length;
  }
  if (last < html.length) segments.push({ kind: "html", html: html.slice(last) });
  return segments;
}
