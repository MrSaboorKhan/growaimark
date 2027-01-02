"use client";

import { useMemo, useState } from "react";
import { makeSlug } from "../../lib/tools/text";
import { CopyButton, fieldClass, Stat, useToolTracking } from "./ui";

export function SlugGenerator({ slug }: { slug: string }) {
  const [title, setTitle] = useState("");
  const [separator, setSeparator] = useState<"-" | "_">("-");
  const [maxLength, setMaxLength] = useState(0);
  const [removeStopWords, setRemoveStopWords] = useState(false);
  const track = useToolTracking(slug);
  const result = useMemo(() => makeSlug(title, { separator, maxLength, removeStopWords }), [title, separator, maxLength, removeStopWords]);
  const lostEverything = title.trim() !== "" && result === "";

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="sg-title" className="mb-2 block text-sm font-bold">Page or article title</label>
        <input id="sg-title" value={title} onChange={(e) => { setTitle(e.target.value); if (e.target.value.trim()) track(); }} className={fieldClass} placeholder="How to Learn Digital Marketing in 2027" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="sg-sep" className="mb-2 block text-sm font-bold">Separator</label>
          <select id="sg-sep" value={separator} onChange={(e) => setSeparator(e.target.value as "-" | "_")} className={fieldClass}>
            <option value="-">Hyphen (-)</option>
            <option value="_">Underscore (_)</option>
          </select>
        </div>
        <div>
          <label htmlFor="sg-max" className="mb-2 block text-sm font-bold">Maximum length</label>
          <input id="sg-max" type="number" min={0} max={200} value={maxLength} onChange={(e) => setMaxLength(Math.max(0, Math.min(200, Number(e.target.value) || 0)))} className={fieldClass} />
          <p className="mt-1 text-xs text-muted">0 means no limit.</p>
        </div>
        <label className="flex items-center gap-2 self-end pb-3 text-sm font-semibold">
          <input type="checkbox" checked={removeStopWords} onChange={(e) => setRemoveStopWords(e.target.checked)} /> Remove common words (the, of, to...)
        </label>
      </div>
      <div>
        <label htmlFor="sg-out" className="mb-2 block text-sm font-bold">Your slug</label>
        <input id="sg-out" readOnly value={result} className={`${fieldClass} bg-surface font-mono`} />
        {lostEverything && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">This tool makes slugs from English letters and numbers. Letters from other scripts are removed, so nothing was left.</p>}
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <CopyButton text={result} />
          <p className="text-sm text-muted">Example address: yourwebsite.com/blog/<span className="font-semibold text-ink">{result || "your-slug"}</span></p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:max-w-md">
        <Stat label="Characters" value={result.length} />
        <Stat label="Words" value={result ? result.split(separator).length : 0} />
      </dl>
    </div>
  );
}
