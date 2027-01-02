// Text helpers used by the free tools. Everything here runs in the browser.

const graphemeCount = (s: string): number => {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    let n = 0;
    for (const _ of new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)) n++;
    return n;
  }
  return Array.from(s).length;
};

export type TextStats = {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingSeconds: number;
  speakingSeconds: number;
};

export function textStats(text: string): TextStats {
  const words = (text.match(/\S+/g) ?? []).length;
  const sentences = text.split(/[.!?۔؟]+(?:\s+|$)/u).filter((s) => /[\p{L}\p{N}]/u.test(s)).length;
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim()).length;
  return {
    words,
    characters: graphemeCount(text.replace(/\r\n/g, "\n")),
    charactersNoSpaces: graphemeCount(text.replace(/\s/g, "")),
    sentences,
    paragraphs,
    readingSeconds: Math.round((words / 200) * 60),
    speakingSeconds: Math.round((words / 130) * 60),
  };
}

export function formatDuration(seconds: number): string {
  if (seconds < 1) return "0 sec";
  if (seconds < 60) return `${seconds} sec`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s ? `${m} min ${s} sec` : `${m} min`;
}

/* ---------- Keywords ---------- */

export const STOP_WORDS = new Set(
  "a about above after again all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its just me more most my no nor not of off on once only or other our out over own same she should so some such than that the their them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your".split(" "),
);

const TOKEN = /[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu;

export function tokenize(text: string): string[] {
  return (text.toLowerCase().match(TOKEN) ?? []).map((t) => t.replace(/^['’-]+|['’-]+$/g, "")).filter(Boolean);
}

export type KeywordRow = { phrase: string; count: number; density: number };

/** Most used 1, 2 or 3 word phrases. Density = times the phrase appears / total words x 100. */
export function keywordStats(text: string, size: 1 | 2 | 3, opts: { ignoreStopWords: boolean; limit?: number; minCount?: number } = { ignoreStopWords: true }): { total: number; rows: KeywordRow[] } {
  const tokens = tokenize(text);
  const total = tokens.length;
  const counts = new Map<string, number>();
  for (let i = 0; i + size <= total; i++) {
    const gram = tokens.slice(i, i + size);
    if (opts.ignoreStopWords && (STOP_WORDS.has(gram[0]) || STOP_WORDS.has(gram[size - 1]))) continue;
    if (size === 1 && gram[0].length < 2) continue;
    const key = gram.join(" ");
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const rows = Array.from(counts, ([phrase, count]) => ({ phrase, count, density: total ? (count / total) * 100 : 0 }))
    .filter((r) => r.count >= (opts.minCount ?? 1))
    .sort((a, b) => b.count - a.count || a.phrase.localeCompare(b.phrase))
    .slice(0, opts.limit ?? 20);
  return { total, rows };
}

/** How often one chosen keyword or phrase appears. */
export function targetKeyword(text: string, keyword: string): { count: number; density: number; total: number } {
  const total = tokenize(text).length;
  const needle = tokenize(keyword);
  if (needle.length === 0 || total === 0) return { count: 0, density: 0, total };
  const tokens = tokenize(text);
  let count = 0;
  for (let i = 0; i + needle.length <= tokens.length; i++) {
    if (needle.every((w, j) => tokens[i + j] === w)) count++;
  }
  return { count, density: (count / total) * 100, total };
}

/* ---------- Case conversion ---------- */

export type CaseMode = "upper" | "lower" | "title" | "sentence" | "camel" | "pascal" | "snake" | "kebab" | "constant";

const SMALL_WORDS = new Set("a an and as at but by for from in nor of on or the to via vs".split(" "));

const capitalize = (w: string) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w);

function splitWords(line: string): string[] {
  return line.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2").match(/[\p{L}\p{N}]+/gu) ?? [];
}

function titleCaseLine(line: string): string {
  const parts = line.toLowerCase().split(/(\s+)/);
  const wordIdx = parts.map((p, i) => (/\S/.test(p) ? i : -1)).filter((i) => i >= 0);
  const first = wordIdx[0];
  const last = wordIdx[wordIdx.length - 1];
  return parts
    .map((p, i) => {
      if (!/\S/.test(p)) return p;
      if (i !== first && i !== last && SMALL_WORDS.has(p.replace(/[^\p{L}]/gu, ""))) return p;
      return p.replace(/(^|[-–—/(["'“])(\p{L})/gu, (_m, pre: string, ch: string) => pre + ch.toUpperCase());
    })
    .join("");
}

function sentenceCase(text: string): string {
  const lower = text.toLowerCase().replace(/\bi\b/g, "I");
  return lower.replace(/(^\s*|[.!?]\s+|\n\s*)(\p{L})/gu, (_m, pre: string, ch: string) => pre + ch.toUpperCase());
}

export function convertCase(text: string, mode: CaseMode): string {
  switch (mode) {
    case "upper": return text.toUpperCase();
    case "lower": return text.toLowerCase();
    case "sentence": return sentenceCase(text);
    case "title": return text.split("\n").map(titleCaseLine).join("\n");
    default: {
      return text
        .split("\n")
        .map((line) => {
          const w = splitWords(line).map((x) => x.toLowerCase());
          if (mode === "camel") return w.map((x, i) => (i === 0 ? x : capitalize(x))).join("");
          if (mode === "pascal") return w.map(capitalize).join("");
          if (mode === "snake") return w.join("_");
          if (mode === "kebab") return w.join("-");
          return w.join("_").toUpperCase(); // constant
        })
        .join("\n");
    }
  }
}

/* ---------- URL slugs ---------- */

export function makeSlug(text: string, opts: { separator?: "-" | "_"; maxLength?: number; removeStopWords?: boolean } = {}): string {
  const sep = opts.separator ?? "-";
  let words = text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
  if (opts.removeStopWords) {
    const kept = words.filter((w) => !STOP_WORDS.has(w));
    if (kept.length) words = kept;
  }
  let slug = words.join(sep);
  const max = opts.maxLength ?? 0;
  if (max > 0 && slug.length > max) {
    slug = slug.slice(0, max);
    const cut = slug.lastIndexOf(sep);
    if (cut > max * 0.5) slug = slug.slice(0, cut);
    slug = slug.replace(new RegExp(`[${sep}]+$`), "");
  }
  return slug;
}
