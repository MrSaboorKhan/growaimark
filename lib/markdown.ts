import MarkdownIt from "markdown-it";

export type TocItem = { id: string; text: string; level: 2 | 3 };

const unsafeUrl = /^\s*(javascript|vbscript|file|data):/i;

function slugifyHeading(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") || "section"
  );
}

function createRenderer() {
  // html: false means any raw HTML typed into an article is shown as text, never run.
  const md = new MarkdownIt({ html: false, linkify: true, typographer: false, breaks: false });
  md.validateLink = (url) => !unsafeUrl.test(url);

  // Headings get ids (for the table of contents). Paragraphs that hold only an image become <figure>.
  md.core.ruler.push("gam_post_process", (state) => {
    const toc: TocItem[] = (state.env.toc = []);
    const used = new Map<string, number>();
    const t = state.tokens;
    for (let i = 0; i < t.length; i++) {
      if (t[i].type === "heading_open" && (t[i].tag === "h2" || t[i].tag === "h3")) {
        const text = t[i + 1]?.content ?? "";
        let id = slugifyHeading(text);
        const n = used.get(id) ?? 0;
        used.set(id, n + 1);
        if (n > 0) id = `${id}-${n + 1}`;
        t[i].attrSet("id", id);
        toc.push({ id, text, level: t[i].tag === "h2" ? 2 : 3 });
      }
      if (
        t[i].type === "paragraph_open" &&
        t[i + 1]?.type === "inline" &&
        t[i + 1].children?.length === 1 &&
        t[i + 1].children![0].type === "image" &&
        t[i + 2]?.type === "paragraph_close"
      ) {
        t[i].tag = "figure";
        t[i].attrSet("class", "post-figure");
        t[i + 2].tag = "figure";
      }
    }
    return true;
  });

  md.renderer.rules.image = (tokens, idx, options, env, self) => {
    const token = tokens[idx];
    const src = md.utils.escapeHtml(String(token.attrGet("src") ?? ""));
    const alt = md.utils.escapeHtml(token.content);
    const caption = token.attrGet("title") == null ? "" : String(token.attrGet("title"));
    const img = `<img src="${src}" alt="${alt}" loading="lazy" decoding="async">`;
    return caption ? `${img}<figcaption>${md.utils.escapeHtml(caption)}</figcaption>` : img;
  };

  md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
    const href = String(tokens[idx].attrGet("href") ?? "");
    if (/^https?:\/\//i.test(href) && !/^https?:\/\/(www\.)?growaimark\.com/i.test(href)) {
      tokens[idx].attrSet("target", "_blank");
      tokens[idx].attrSet("rel", "noopener noreferrer");
    }
    return self.renderToken(tokens, idx, options);
  };

  md.renderer.rules.table_open = () => '<div class="table-wrap"><table>';
  md.renderer.rules.table_close = () => "</table></div>";
  return md;
}

const md = createRenderer();

export function renderMarkdown(source: string): { html: string; toc: TocItem[] } {
  const env: { toc?: TocItem[] } = {};
  const html = md.render(source, env);
  return { html, toc: env.toc ?? [] };
}

export function readingMinutes(source: string): number {
  const words = source.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 100)
      .replace(/-$/, "") || "post"
  );
}
