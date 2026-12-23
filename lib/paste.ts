import TurndownService from "turndown";
import { tables, strikethrough } from "turndown-plugin-gfm";

/**
 * Converts text copied from Word, Google Docs or a web page (HTML on the clipboard) into the
 * Markdown used by the article editor. Runs in the browser only.
 */
export type PasteStats = { headings: number; tables: number; lists: number; images: number };

const SAFE_HREF = /^(https?:\/\/|mailto:|\/)/i;
const SHOW_COMMENT = 128; // NodeFilter.SHOW_COMMENT

function unwrap(el: Element) {
  const parent = el.parentNode;
  if (!parent) return;
  while (el.firstChild) parent.insertBefore(el.firstChild, el);
  parent.removeChild(el);
}

function replaceTag(doc: Document, el: Element, tag: string): Element {
  const next = doc.createElement(tag);
  while (el.firstChild) next.appendChild(el.firstChild);
  el.replaceWith(next);
  return next;
}

function cleanDocument(doc: Document, stats: PasteStats) {
  // Comments (Word's conditional comments), styles, scripts
  const walker = doc.createTreeWalker(doc.body, SHOW_COMMENT);
  const comments: Node[] = [];
  while (walker.nextNode()) comments.push(walker.currentNode);
  comments.forEach((c) => c.parentNode?.removeChild(c));
  doc.querySelectorAll("style, script, meta, link, title, xml").forEach((n) => n.remove());

  // Word's <o:p> and other namespaced tags
  Array.from(doc.body.querySelectorAll("*")).filter((e) => e.tagName.includes(":")).forEach(unwrap);

  // Google Docs wraps everything in <b style="font-weight:normal">, and uses styled spans for bold/italic
  doc.querySelectorAll("b, strong").forEach((el) => {
    if (/(?:^|[;\s])font-weight:\s*(normal|400)/i.test(el.getAttribute("style") ?? "")) unwrap(el);
  });
  doc.querySelectorAll("span[style]").forEach((el) => {
    const style = el.getAttribute("style") ?? "";
    const bold = /(?:^|[;\s])font-weight:\s*(bold|[6-9]00)/i.test(style);
    const italic = /(?:^|[;\s])font-style:\s*italic/i.test(style);
    if (bold) replaceTag(doc, el, "strong");
    else if (italic) replaceTag(doc, el, "em");
  });

  // Images cannot be pasted (they would point to files on your computer)
  doc.querySelectorAll("img").forEach((img) => {
    stats.images++;
    img.remove();
  });

  // Links: keep only real web, email or site links
  doc.querySelectorAll("a").forEach((a) => {
    const href = a.getAttribute("href") ?? "";
    if (!SAFE_HREF.test(href)) unwrap(a);
  });
}

/** Word writes bullets and numbers as plain paragraphs. Turn them into real nested lists. */
function convertWordLists(doc: Document) {
  const isListPara = (el: Element | null): el is HTMLElement =>
    !!el && el.tagName === "P" && /mso-list:\s*(?!none)[^;]*level\d+/i.test(el.getAttribute("style") ?? "");

  const paragraphs = Array.from(doc.body.querySelectorAll("p")).filter(isListPara);
  const done = new Set<Element>();

  for (const first of paragraphs) {
    if (done.has(first)) continue;
    const group: HTMLElement[] = [];
    let cur: Element | null = first;
    while (isListPara(cur)) {
      group.push(cur);
      done.add(cur);
      cur = cur.nextElementSibling;
    }

    const root = doc.createElement("div");
    type Frame = { list: HTMLElement; level: number; ordered: boolean };
    const stack: Frame[] = [];

    for (const p of group) {
      const level = Number(/level(\d+)/i.exec(p.getAttribute("style") ?? "")?.[1] ?? 1);
      const marker = p.querySelector('span[style*="mso-list:Ignore"], span[style*="mso-list: Ignore"]');
      const markerText = (marker?.textContent ?? "").replace(/\u00a0/g, " ").trim();
      const ordered = /^[0-9a-zA-Z]{1,4}[.)]$/.test(markerText);
      marker?.remove();

      const li = doc.createElement("li");
      li.innerHTML = p.innerHTML;

      while (stack.length && stack[stack.length - 1].level > level) stack.pop();
      if (stack.length && stack[stack.length - 1].level === level && stack[stack.length - 1].ordered !== ordered) stack.pop();

      if (!stack.length || stack[stack.length - 1].level < level) {
        const list = doc.createElement(ordered ? "ol" : "ul");
        if (stack.length) {
          const parentLi = stack[stack.length - 1].list.lastElementChild;
          (parentLi ?? stack[stack.length - 1].list).appendChild(list);
        } else {
          root.appendChild(list);
        }
        stack.push({ list, level, ordered });
      }
      stack[stack.length - 1].list.appendChild(li);
    }

    group[0].replaceWith(...Array.from(root.childNodes));
    group.slice(1).forEach((p) => p.remove());
  }
}

/** Word/Docs tables have no header row and paragraphs inside cells. Markdown needs both fixed. */
function fixTables(doc: Document, stats: PasteStats) {
  doc.querySelectorAll("table").forEach((table) => {
    const rows = Array.from(table.querySelectorAll("tr"));
    if (rows.length === 0) return table.remove();
    stats.tables++;

    table.querySelectorAll("td, th").forEach((cell) => {
      cell.innerHTML = cell.innerHTML
        .replace(/<\/(p|div|li)>/gi, " ")
        .replace(/<br\s*\/?>/gi, " ");
      cell.querySelectorAll("p, div, ul, ol, li, table").forEach(unwrap);
      // A pipe would split the cell: use its HTML entity, which the blog renders as "|".
      const walker = doc.createTreeWalker(cell, 4 /* SHOW_TEXT */);
      const texts: Node[] = [];
      while (walker.nextNode()) texts.push(walker.currentNode);
      texts.forEach((t) => { t.nodeValue = (t.nodeValue ?? "").replace(/\|/g, "&#124;"); });
    });

    Array.from(rows[0].children).forEach((cell) => {
      if (cell.tagName === "TD") replaceTag(doc, cell, "th");
    });
  });
}

/** The highest heading level found becomes H2, everything below it becomes H3. */
function mapHeadings(doc: Document, stats: PasteStats) {
  const headings = Array.from(doc.body.querySelectorAll("h1, h2, h3, h4, h5, h6"));
  if (headings.length === 0) return;
  const top = Math.min(...headings.map((h) => Number(h.tagName[1])));
  headings.forEach((h) => {
    h.querySelectorAll("strong, b, em, i, a, span").forEach(unwrap);
    if (!(h.textContent ?? "").trim()) return h.remove();
    replaceTag(doc, h, Number(h.tagName[1]) === top ? "h2" : "h3");
    stats.headings++;
  });
}

function removeEmptyParagraphs(doc: Document) {
  doc.querySelectorAll("p, div").forEach((el) => {
    if (!(el.textContent ?? "").replace(/\u00a0/g, " ").trim() && !el.querySelector("table, ul, ol, img")) el.remove();
  });
}

function createConverter() {
  const td = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced", bulletListMarker: "-", emDelimiter: "*", strongDelimiter: "**" });
  td.use([tables, strikethrough]);
  return td;
}

export function htmlToMarkdown(html: string): { markdown: string; stats: PasteStats } {
  const stats: PasteStats = { headings: 0, tables: 0, lists: 0, images: 0 };
  const doc = new DOMParser().parseFromString(html, "text/html");

  cleanDocument(doc, stats);
  convertWordLists(doc);
  fixTables(doc, stats);
  mapHeadings(doc, stats);
  removeEmptyParagraphs(doc);
  stats.lists = doc.body.querySelectorAll(":scope > ul, :scope > ol, :scope > div > ul, :scope > div > ol").length;

  const markdown = createConverter()
    .turndown(doc.body.innerHTML)
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return { markdown, stats };
}
