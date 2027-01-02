"use client";

import { useMemo, useState } from "react";
import { convertCase, type CaseMode } from "../../lib/tools/text";
import { btnClass, CopyButton, fieldClass, useToolTracking } from "./ui";

const MODES: { id: CaseMode; label: string }[] = [
  { id: "upper", label: "UPPERCASE" },
  { id: "lower", label: "lowercase" },
  { id: "title", label: "Title Case" },
  { id: "sentence", label: "Sentence case" },
  { id: "camel", label: "camelCase" },
  { id: "pascal", label: "PascalCase" },
  { id: "snake", label: "snake_case" },
  { id: "kebab", label: "kebab-case" },
  { id: "constant", label: "CONSTANT_CASE" },
];

export function CaseConverter({ slug }: { slug: string }) {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<CaseMode>("sentence");
  const track = useToolTracking(slug);
  const result = useMemo(() => convertCase(text, mode), [text, mode]);

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="cc-in" className={`${"block text-sm font-bold"} mb-2`}>Your text</label>
        <textarea id="cc-in" value={text} onChange={(e) => { setText(e.target.value); if (e.target.value.trim()) track(); }} rows={6} className={fieldClass} placeholder="Type or paste your text here..." />
      </div>
      <div role="group" aria-label="Choose a case" className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button key={m.id} type="button" aria-pressed={mode === m.id} onClick={() => setMode(m.id)} className={`rounded-lg px-3.5 py-2 text-sm font-semibold ${mode === m.id ? "bg-navy-900 text-white" : "border border-line bg-white hover:bg-slate-50"}`}>
            {m.label}
          </button>
        ))}
      </div>
      <div>
        <label htmlFor="cc-out" className="mb-2 block text-sm font-bold">Result</label>
        <textarea id="cc-out" value={result} readOnly rows={6} className={`${fieldClass} bg-surface`} />
        <div className="mt-3 flex gap-2">
          <CopyButton text={result} />
          <button type="button" className={btnClass} onClick={() => setText("")} disabled={!text}>Clear</button>
        </div>
      </div>
    </div>
  );
}
