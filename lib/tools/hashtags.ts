import { STOP_WORDS } from "./text";

export type HashtagOptions = { style: "camel" | "lower"; includeWords: boolean; max: number };

const wordsOf = (s: string) => s.match(/[\p{L}\p{N}]+/gu) ?? [];
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();

/** Turns keywords or short phrases (one per line or separated by commas) into hashtags. No popularity data is invented. */
export function makeHashtags(input: string, opts: HashtagOptions): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const add = (words: string[]) => {
    if (words.length === 0) return;
    const body = opts.style === "camel" ? words.map(cap).join("") : words.join("").toLowerCase();
    if (!body || body.length > 60 || /^\p{N}+$/u.test(body)) return; // all-number hashtags do not work as links
    const key = body.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(`#${body}`);
  };

  const phrases = input.split(/[\n,;]+/).map((p) => p.trim()).filter(Boolean);
  for (const phrase of phrases) add(wordsOf(phrase));
  if (opts.includeWords) {
    for (const phrase of phrases) {
      const words = wordsOf(phrase);
      if (words.length < 2) continue;
      for (const w of words) if (w.length > 2 && !STOP_WORDS.has(w.toLowerCase())) add([w]);
    }
  }
  return out.slice(0, Math.max(1, opts.max));
}
