"use client";

import { useMemo, useState } from "react";
import { formatDuration, keywordStats, textStats } from "../../lib/tools/text";
import { btnClass, CopyButton, fieldClass, Stat, useToolTracking } from "./ui";

const LIMITS = [
  { label: "X (Twitter) post", limit: 280 },
  { label: "Instagram caption", limit: 2200 },
  { label: "LinkedIn post", limit: 3000 },
  { label: "SMS (one message)", limit: 160 },
  { label: "Google title (guideline)", limit: 60 },
  { label: "Meta description (guideline)", limit: 160 },
];

export function WordCounter({ slug, mode }: { slug: string; mode: "word" | "character" }) {
  const [text, setText] = useState("");
  const track = useToolTracking(slug);
  const s = useMemo(() => textStats(text), [text]);
  const top = useMemo(() => (mode === "word" ? keywordStats(text, 1, { ignoreStopWords: true, limit: 8 }).rows : []), [text, mode]);

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="wc-text" className="sr-only">Your text</label>
        <textarea
          id="wc-text"
          value={text}
          onChange={(e) => { setText(e.target.value); if (e.target.value.trim()) track(); }}
          rows={10}
          placeholder="Type or paste your text here..."
          className={fieldClass}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={btnClass} onClick={() => setText("")} disabled={!text}>Clear</button>
          <CopyButton text={text} label="Copy text" />
        </div>
      </div>

      {mode === "word" ? (
        <>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-live="polite">
            <Stat label="Words" value={s.words.toLocaleString()} />
            <Stat label="Characters" value={s.characters.toLocaleString()} />
            <Stat label="Sentences" value={s.sentences.toLocaleString()} />
            <Stat label="Paragraphs" value={s.paragraphs.toLocaleString()} />
            <Stat label="Without spaces" value={s.charactersNoSpaces.toLocaleString()} />
            <Stat label="Reading time" value={formatDuration(s.readingSeconds)} />
            <Stat label="Speaking time" value={formatDuration(s.speakingSeconds)} />
          </dl>
          {top.length > 0 && (
            <div>
              <h3 className="font-bold">Most used words</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {top.map((r) => (
                  <li key={r.phrase} className="rounded-full bg-surface px-3 py-1 text-sm font-semibold">{r.phrase} <span className="text-muted">× {r.count}</span></li>
                ))}
              </ul>
            </div>
          )}
        </>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-3" aria-live="polite">
            <Stat label="Characters (with spaces)" value={s.characters.toLocaleString()} />
            <Stat label="Characters (no spaces)" value={s.charactersNoSpaces.toLocaleString()} />
            <Stat label="Words" value={s.words.toLocaleString()} />
          </dl>
          <div>
            <h3 className="font-bold">Typical limits</h3>
            <p className="mt-1 text-sm text-muted">Platforms change their limits and may count some characters differently. Confirm on the platform.</p>
            <ul className="mt-4 space-y-3">
              {LIMITS.map((l) => {
                const pct = Math.min(100, (s.characters / l.limit) * 100);
                const over = s.characters > l.limit;
                return (
                  <li key={l.label}>
                    <div className="flex justify-between text-sm font-semibold">
                      <span>{l.label}</span>
                      <span className={over ? "text-red-700" : "text-muted"}>{s.characters.toLocaleString()} / {l.limit.toLocaleString()}{over ? ` (${(s.characters - l.limit).toLocaleString()} over)` : ""}</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={l.label} aria-valuemin={0} aria-valuemax={l.limit} aria-valuenow={Math.min(s.characters, l.limit)}>
                      <div className={`h-full rounded-full ${over ? "bg-red-500" : "bg-electric"}`} style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
