"use client";

import { useMemo, useState } from "react";
import { keywordStats, targetKeyword } from "../../lib/tools/text";
import { fieldClass, Stat, useToolTracking } from "./ui";

export function KeywordDensity({ slug }: { slug: string }) {
  const [text, setText] = useState("");
  const [keyword, setKeyword] = useState("");
  const [size, setSize] = useState<1 | 2 | 3>(1);
  const [ignoreStopWords, setIgnore] = useState(true);
  const track = useToolTracking(slug);

  const stats = useMemo(() => keywordStats(text, size, { ignoreStopWords, limit: 20 }), [text, size, ignoreStopWords]);
  const target = useMemo(() => targetKeyword(text, keyword), [text, keyword]);

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="kd-text" className="mb-2 block text-sm font-bold">Your text</label>
        <textarea id="kd-text" value={text} onChange={(e) => { setText(e.target.value); if (e.target.value.trim()) track(); }} rows={9} className={fieldClass} placeholder="Paste your article here..." />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-1">
          <label htmlFor="kd-kw" className="mb-2 block text-sm font-bold">Target keyword (optional)</label>
          <input id="kd-kw" value={keyword} onChange={(e) => setKeyword(e.target.value)} className={fieldClass} placeholder="digital marketing" />
        </div>
        <div>
          <label htmlFor="kd-size" className="mb-2 block text-sm font-bold">Show</label>
          <select id="kd-size" value={size} onChange={(e) => setSize(Number(e.target.value) as 1 | 2 | 3)} className={fieldClass}>
            <option value={1}>Single words</option>
            <option value={2}>2-word phrases</option>
            <option value={3}>3-word phrases</option>
          </select>
        </div>
        <label className="flex items-center gap-2 self-end pb-3 text-sm font-semibold">
          <input type="checkbox" checked={ignoreStopWords} onChange={(e) => setIgnore(e.target.checked)} /> Ignore common words
        </label>
      </div>

      {keyword.trim() && (
        <dl className="grid grid-cols-3 gap-3" aria-live="polite">
          <Stat label="Times used" value={target.count} />
          <Stat label="Density" value={`${target.density.toFixed(2)}%`} />
          <Stat label="Total words" value={target.total} />
        </dl>
      )}

      {stats.rows.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[22rem] text-left text-[15px]">
            <caption className="sr-only">Most used {size === 1 ? "words" : `${size}-word phrases`}</caption>
            <thead className="bg-surface"><tr><th scope="col" className="p-3">{size === 1 ? "Word" : "Phrase"}</th><th scope="col" className="p-3">Count</th><th scope="col" className="p-3">Density</th></tr></thead>
            <tbody>
              {stats.rows.map((r) => (
                <tr key={r.phrase} className="border-t border-line"><td className="p-3 font-semibold">{r.phrase}</td><td className="p-3 tabular-nums">{r.count}</td><td className="p-3 tabular-nums">{r.density.toFixed(2)}%</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        text.trim() && <p className="rounded-xl bg-surface p-4 text-muted">Nothing to show for this setting. Try single words, or turn off Ignore common words.</p>
      )}
    </div>
  );
}
