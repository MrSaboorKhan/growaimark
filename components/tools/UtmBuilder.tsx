"use client";

import { useMemo, useState } from "react";
import { buildUtmUrl } from "../../lib/tools/utm";
import { CopyButton, fieldClass, useToolTracking } from "./ui";

const SOURCES = ["google", "facebook", "instagram", "linkedin", "x", "youtube", "newsletter", "whatsapp"];
const MEDIUMS = ["cpc", "social", "email", "organic", "referral", "display", "affiliate", "qr"];

export function UtmBuilder({ slug }: { slug: string }) {
  const [f, setF] = useState({ url: "", source: "", medium: "", campaign: "", term: "", content: "", id: "" });
  const [lowercase, setLowercase] = useState(true);
  const [spaces, setSpaces] = useState<"dash" | "underscore" | "encode">("dash");
  const track = useToolTracking(slug);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setF((o) => ({ ...o, [k]: e.target.value }));
    if (e.target.value.trim()) track();
  };

  const result = useMemo(() => (f.url.trim() ? buildUtmUrl(f, { lowercase, spaces }) : null), [f, lowercase, spaces]);

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="utm-url" className="mb-2 block text-sm font-bold">Page address</label>
        <input id="utm-url" value={f.url} onChange={set("url")} className={fieldClass} placeholder="https://yourwebsite.com/landing-page" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="utm-source" className="mb-2 block text-sm font-bold">Source <span className="font-normal text-muted">(required)</span></label>
          <input id="utm-source" list="utm-sources" value={f.source} onChange={set("source")} className={fieldClass} placeholder="facebook" />
          <datalist id="utm-sources">{SOURCES.map((s) => <option key={s} value={s} />)}</datalist>
        </div>
        <div>
          <label htmlFor="utm-medium" className="mb-2 block text-sm font-bold">Medium <span className="font-normal text-muted">(required)</span></label>
          <input id="utm-medium" list="utm-mediums" value={f.medium} onChange={set("medium")} className={fieldClass} placeholder="social" />
          <datalist id="utm-mediums">{MEDIUMS.map((s) => <option key={s} value={s} />)}</datalist>
        </div>
        <div>
          <label htmlFor="utm-campaign" className="mb-2 block text-sm font-bold">Campaign <span className="font-normal text-muted">(required)</span></label>
          <input id="utm-campaign" value={f.campaign} onChange={set("campaign")} className={fieldClass} placeholder="spring-sale" />
        </div>
        <div>
          <label htmlFor="utm-term" className="mb-2 block text-sm font-bold">Term <span className="font-normal text-muted">(optional)</span></label>
          <input id="utm-term" value={f.term} onChange={set("term")} className={fieldClass} placeholder="paid keyword" />
        </div>
        <div>
          <label htmlFor="utm-content" className="mb-2 block text-sm font-bold">Content <span className="font-normal text-muted">(optional)</span></label>
          <input id="utm-content" value={f.content} onChange={set("content")} className={fieldClass} placeholder="banner-a" />
        </div>
        <div>
          <label htmlFor="utm-id" className="mb-2 block text-sm font-bold">Campaign ID <span className="font-normal text-muted">(optional)</span></label>
          <input id="utm-id" value={f.id} onChange={set("id")} className={fieldClass} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-5 text-sm font-semibold">
        <label className="flex items-center gap-2"><input type="checkbox" checked={lowercase} onChange={(e) => setLowercase(e.target.checked)} /> Make everything lowercase</label>
        <label className="flex items-center gap-2">
          Spaces become
          <select value={spaces} onChange={(e) => setSpaces(e.target.value as typeof spaces)} className="rounded-lg border border-line bg-white px-2 py-1.5">
            <option value="dash">hyphens (-)</option>
            <option value="underscore">underscores (_)</option>
            <option value="encode">%20</option>
          </select>
        </label>
      </div>

      <div aria-live="polite">
        <label htmlFor="utm-out" className="mb-2 block text-sm font-bold">Your tracking link</label>
        <textarea id="utm-out" readOnly rows={3} value={result?.ok ? result.url : ""} className={`${fieldClass} bg-surface font-mono text-sm`} placeholder="Fill in the fields above to build your link." />
        {result && !result.ok && <p className="mt-2 text-sm text-muted">{result.error}</p>}
        {result?.ok && result.warnings.map((w) => <p key={w} className="mt-2 text-sm font-semibold text-amber-700">{w}</p>)}
        <div className="mt-3"><CopyButton text={result?.ok ? result.url : ""} label="Copy link" /></div>
      </div>
    </div>
  );
}
