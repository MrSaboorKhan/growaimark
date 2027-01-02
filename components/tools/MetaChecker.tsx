"use client";

import { useEffect, useMemo, useState } from "react";
import { breadcrumbUrl, checkDescription, checkTitle, previewText, type LengthCheck } from "../../lib/tools/meta";
import { fieldClass, useToolTracking } from "./ui";

const colour = { empty: "text-muted", short: "text-amber-700", good: "text-emerald-700", long: "text-red-700" } as const;
const TITLE_PIXELS = 600; // approximate width Google shows for a desktop title

function Counter({ check, id }: { check: LengthCheck; id: string }) {
  return (
    <p id={id} className={`mt-1.5 text-sm font-semibold ${colour[check.status]}`} aria-live="polite">
      {check.length} characters. {check.message}
    </p>
  );
}

export function MetaChecker({ slug, mode }: { slug: string; mode: "title" | "description" }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [pixels, setPixels] = useState<number | null>(null);
  const track = useToolTracking(slug);

  const tCheck = useMemo(() => checkTitle(title), [title]);
  const dCheck = useMemo(() => checkDescription(description), [description]);

  useEffect(() => {
    try {
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx || !title.trim()) return setPixels(null);
      ctx.font = "20px Arial, Helvetica, sans-serif";
      setPixels(Math.round(ctx.measureText(title).width));
    } catch {
      setPixels(null);
    }
  }, [title]);

  const titleField = (
    <div>
      <label htmlFor="mc-title" className="mb-2 block text-sm font-bold">{mode === "title" ? "Title tag" : "Page title (optional, for the preview)"}</label>
      <input id="mc-title" value={title} onChange={(e) => { setTitle(e.target.value); if (e.target.value.trim()) track(); }} aria-describedby="mc-title-count" className={fieldClass} placeholder="Your page title | Your brand" />
      {mode === "title" && <Counter check={tCheck} id="mc-title-count" />}
      {mode === "title" && pixels !== null && (
        <div className="mt-2">
          <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Approximate title width" aria-valuemin={0} aria-valuemax={TITLE_PIXELS} aria-valuenow={Math.min(pixels, TITLE_PIXELS)}>
            <div className={`h-full rounded-full ${pixels > TITLE_PIXELS ? "bg-red-500" : "bg-electric"}`} style={{ width: `${Math.min(100, (pixels / TITLE_PIXELS) * 100)}%` }} />
          </div>
          <p className="mt-1 text-xs text-muted">About {pixels}px of roughly {TITLE_PIXELS}px. Google cuts titles by width, not by characters, so this is only a guide.</p>
        </div>
      )}
    </div>
  );

  const descField = (
    <div>
      <label htmlFor="mc-desc" className="mb-2 block text-sm font-bold">{mode === "description" ? "Meta description" : "Meta description (optional, for the preview)"}</label>
      <textarea id="mc-desc" value={description} onChange={(e) => { setDescription(e.target.value); if (e.target.value.trim()) track(); }} aria-describedby="mc-desc-count" rows={3} className={fieldClass} placeholder="A short summary of what people will find on the page." />
      {mode === "description" && <Counter check={dCheck} id="mc-desc-count" />}
    </div>
  );

  const shownTitle = previewText(title || "Your page title", 60);
  const shownDesc = previewText(description || "Your meta description will appear here.", 160);

  return (
    <div className="space-y-5">
      {mode === "title" ? <>{titleField}{descField}</> : <>{descField}{titleField}</>}
      <div>
        <label htmlFor="mc-url" className="mb-2 block text-sm font-bold">Page address (optional, for the preview)</label>
        <input id="mc-url" value={url} onChange={(e) => setUrl(e.target.value)} className={fieldClass} placeholder="https://yourwebsite.com/blog/page-name" />
      </div>
      <div>
        <h3 className="font-bold">Search result preview</h3>
        <p className="mt-1 text-sm text-muted">An approximation of how your result may look. Google may show something different.</p>
        <div className="mt-3 rounded-2xl border border-line bg-white p-5">
          <p className="truncate text-sm text-slate-700">{url ? breadcrumbUrl(url) : "yourwebsite.com › blog › page-name"}</p>
          <p className="mt-1 text-xl leading-snug text-[#1a0dab]">{shownTitle}</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-700">{shownDesc}</p>
        </div>
      </div>
    </div>
  );
}
