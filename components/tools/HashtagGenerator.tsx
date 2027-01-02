"use client";

import { useMemo, useState } from "react";
import { makeHashtags } from "../../lib/tools/hashtags";
import { CopyButton, fieldClass, useToolTracking } from "./ui";

export function HashtagGenerator({ slug }: { slug: string }) {
  const [text, setText] = useState("");
  const [style, setStyle] = useState<"camel" | "lower">("camel");
  const [includeWords, setIncludeWords] = useState(false);
  const [max, setMax] = useState(30);
  const track = useToolTracking(slug);
  const tags = useMemo(() => makeHashtags(text, { style, includeWords, max }), [text, style, includeWords, max]);
  const joined = tags.join(" ");

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="hg-in" className="mb-2 block text-sm font-bold">Topics or keywords</label>
        <textarea id="hg-in" value={text} onChange={(e) => { setText(e.target.value); if (e.target.value.trim()) track(); }} rows={5} className={fieldClass} placeholder={"digital marketing\nsmall business tips\nSEO"} />
        <p className="mt-1 text-xs text-muted">One per line, or separated by commas.</p>
      </div>
      <div className="flex flex-wrap items-center gap-5 text-sm font-semibold">
        <label className="flex items-center gap-2">
          Style
          <select value={style} onChange={(e) => setStyle(e.target.value as "camel" | "lower")} className="rounded-lg border border-line bg-white px-2 py-1.5">
            <option value="camel">#CamelCase</option>
            <option value="lower">#lowercase</option>
          </select>
        </label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={includeWords} onChange={(e) => setIncludeWords(e.target.checked)} /> Also add single words</label>
        <label className="flex items-center gap-2">
          Maximum
          <input type="number" min={1} max={100} value={max} onChange={(e) => setMax(Math.max(1, Math.min(100, Number(e.target.value) || 1)))} className="w-20 rounded-lg border border-line bg-white px-2 py-1.5" />
        </label>
      </div>
      <div aria-live="polite">
        <p className="mb-2 text-sm font-bold">Your hashtags {tags.length > 0 && <span className="font-normal text-muted">({tags.length})</span>}</p>
        {tags.length > 0 ? (
          <ul className="flex flex-wrap gap-2">{tags.map((t) => <li key={t} className="rounded-full bg-surface px-3 py-1.5 text-sm font-semibold text-navy-800">{t}</li>)}</ul>
        ) : (
          <p className="rounded-xl bg-surface p-4 text-muted">Your hashtags will appear here.</p>
        )}
        <div className="mt-4"><CopyButton text={joined} label="Copy all" /></div>
      </div>
    </div>
  );
}
