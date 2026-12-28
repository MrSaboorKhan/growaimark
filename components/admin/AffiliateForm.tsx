"use client";

import { useState } from "react";
import { AFFILIATE_CATEGORIES } from "../../lib/affiliate";
import { MediaManager, type MediaItem } from "./MediaManager";

export type ProductFormData = {
  id: number | null;
  name: string; slug: string; brand: string; logoUrl: string; category: string;
  shortDescription: string; detailedDescription: string; features: string; pros: string; cons: string;
  suitableFor: string; pricingText: string; pricingVerifiedOn: string;
  websiteUrl: string; affiliateUrl: string; networkName: string; commissionNote: string; disclosure: string;
  status: "active" | "inactive"; showOnBlog: boolean; sortOrder: number;
};

const empty: ProductFormData = {
  id: null, name: "", slug: "", brand: "", logoUrl: "", category: AFFILIATE_CATEGORIES[0],
  shortDescription: "", detailedDescription: "", features: "", pros: "", cons: "", suitableFor: "",
  pricingText: "", pricingVerifiedOn: "", websiteUrl: "", affiliateUrl: "", networkName: "", commissionNote: "",
  disclosure: "", status: "inactive", showOnBlog: false, sortOrder: 0,
};

const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-").slice(0, 80).replace(/-$/, "");
const input = "mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-base focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/30";
const label = "block text-sm font-bold";
const hint = "mt-1 text-xs text-muted";

export function AffiliateForm({ initial }: { initial: ProductFormData | null }) {
  const [p, setP] = useState<ProductFormData>(initial ?? empty);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [picker, setPicker] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = <K extends keyof ProductFormData>(k: K, v: ProductFormData[K]) => setP((o) => ({ ...o, [k]: v }));
  const err = (k: string) => (errors[k] ? <p role="alert" className="mt-1 text-sm font-semibold text-red-700">{errors[k]}</p> : null);

  async function save() {
    setBusy(true); setMsg(null); setErrors({});
    const { id, ...rest } = p;
    try {
      const res = await fetch("/api/admin/affiliate", { method: id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(id ? { id, ...rest } : rest) });
      if (res.status === 401) { window.location.href = "/admin/login"; return; }
      const r = (await res.json().catch(() => null)) as { ok: boolean; id?: number; error?: string; fieldErrors?: Record<string, string> } | null;
      if (res.ok && r?.ok) {
        if (!id && r.id) { window.location.href = `/admin/affiliate/${r.id}`; return; }
        setMsg({ type: "ok", text: "Saved." });
      } else {
        setErrors(r?.fieldErrors ?? {});
        setMsg({ type: "error", text: r?.error ?? "Could not save." });
      }
    } catch { setMsg({ type: "error", text: "Could not reach the server." }); }
    setBusy(false);
  }

  async function remove() {
    setBusy(true);
    const res = await fetch("/api/admin/affiliate", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id }) });
    const r = (await res.json().catch(() => null)) as { ok: boolean; error?: string } | null;
    if (res.ok && r?.ok) { window.location.href = "/admin/affiliate"; return; }
    setMsg({ type: "error", text: r?.error ?? "Could not delete." });
    setConfirmDelete(false);
    setBusy(false);
  }

  const text = (k: keyof ProductFormData, title: string, opts: { help?: string; placeholder?: string; type?: string } = {}) => (
    <div>
      <label htmlFor={k} className={label}>{title}</label>
      <input id={k} type={opts.type ?? "text"} value={String(p[k] ?? "")} placeholder={opts.placeholder} onChange={(e) => set(k, e.target.value as never)} className={input} />
      {opts.help && <p className={hint}>{opts.help}</p>}
      {err(k)}
    </div>
  );
  const area = (k: keyof ProductFormData, title: string, rows: number, help?: string) => (
    <div>
      <label htmlFor={k} className={label}>{title}</label>
      <textarea id={k} rows={rows} value={String(p[k] ?? "")} onChange={(e) => set(k, e.target.value as never)} className={input} />
      {help && <p className={hint}>{help}</p>}
      {err(k)}
    </div>
  );

  return (
    <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-5 rounded-2xl bg-white p-6 ring-1 ring-line">
        <div>
          <label htmlFor="name" className={label}>Product name</label>
          <input id="name" value={p.name} onChange={(e) => { set("name", e.target.value); if (!slugTouched) setP((o) => ({ ...o, name: e.target.value, slug: slugify(e.target.value) })); }} className={input} />
          {err("name")}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {text("brand", "Brand / company")}
          <div>
            <label htmlFor="category" className={label}>Category</label>
            <select id="category" value={p.category} onChange={(e) => set("category", e.target.value)} className={input}>
              {AFFILIATE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {err("category")}
          </div>
        </div>
        {area("shortDescription", "Short description", 3, "Shown on the product card. At least 20 characters. Describe only what you can verify.")}
        {area("detailedDescription", "Detailed description (optional)", 5, "Shown under a 'More about' link on the card.")}
        <div className="grid gap-5 sm:grid-cols-3">
          {area("features", "Key features", 6, "One per line, up to 8. The first 4 appear on the card.")}
          {area("pros", "Pros", 6, "One per line.")}
          {area("cons", "Cons", 6, "One per line.")}
        </div>
        {text("suitableFor", "Best suited for", { help: "For example: small businesses that need simple email campaigns." })}

        <fieldset className="space-y-4 rounded-xl border border-line p-4">
          <legend className="px-1 text-sm font-bold">Pricing</legend>
          {text("pricingText", "Pricing information", { help: "Copy it from the official pricing page. Never guess." })}
          <div>
            <label htmlFor="pricingVerifiedOn" className={label}>Date you checked this price</label>
            <input id="pricingVerifiedOn" type="date" value={p.pricingVerifiedOn} onChange={(e) => set("pricingVerifiedOn", e.target.value)} className={`${input} max-w-xs`} />
            <p className={hint}>Pricing is shown on the website only when this date is filled in, together with the date.</p>
            {err("pricingVerifiedOn")}
          </div>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          {text("websiteUrl", "Official website link", { placeholder: "https://", help: "Required for an active product." })}
          {text("affiliateUrl", "Affiliate tracking link", { placeholder: "https://", help: "From your affiliate network. If empty, the official link is used." })}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {text("networkName", "Affiliate network", { help: "For example: the program or network name." })}
          {text("commissionNote", "Commission notes (private)", { help: "Only you see this. It is never shown on the website." })}
        </div>
        {text("disclosure", "Extra disclosure text for this product (optional)", { help: "Shown under this product's button. Use it if the program requires specific wording." })}
      </div>

      <aside className="space-y-5">
        <section className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-line">
          <h2 className="font-extrabold">Status</h2>
          <div className="flex gap-4 text-sm font-semibold">
            {(["inactive", "active"] as const).map((s) => (
              <label key={s} className="flex items-center gap-1.5 capitalize"><input type="radio" name="status" checked={p.status === s} onChange={() => set("status", s)} /> {s}</label>
            ))}
          </div>
          <p className={hint}>Only active products appear on the website.</p>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={p.showOnBlog} onChange={(e) => set("showOnBlog", e.target.checked)} /> Show in &quot;Recommended Marketing Tools&quot; on the blog page</label>
          <div>
            <label htmlFor="sortOrder" className={label}>Order</label>
            <input id="sortOrder" type="number" min={0} max={9999} value={p.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value))} className={`${input} w-28`} />
            <p className={hint}>Lower numbers appear first.</p>
          </div>
          <div>
            <label htmlFor="slug" className={label}>URL name</label>
            <input id="slug" value={p.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value.toLowerCase()); }} className={input} />
            <p className={hint}>Used in articles: {"{{product:"}{p.slug || "name"}{"}}"}. Cannot change once an article uses it.</p>
            {err("slug")}
          </div>
          <button type="button" onClick={save} disabled={busy} className="w-full rounded-xl bg-electric px-5 py-3 font-bold text-white hover:bg-blue-600 disabled:cursor-wait disabled:bg-slate-400">{busy ? "Saving..." : "Save product"}</button>
          {msg && <p role={msg.type === "error" ? "alert" : "status"} className={`rounded-lg px-3 py-2 text-sm font-semibold ${msg.type === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}
          {p.id && (confirmDelete ? (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-semibold text-red-700">Delete permanently?</span>
              <button type="button" onClick={remove} className="rounded-lg bg-red-600 px-3 py-1.5 font-bold text-white">Yes, delete</button>
              <button type="button" onClick={() => setConfirmDelete(false)} className="rounded-lg border border-line px-3 py-1.5 font-semibold">Cancel</button>
            </div>
          ) : <button type="button" onClick={() => setConfirmDelete(true)} className="text-sm font-semibold text-red-700 hover:underline">Delete product</button>)}
        </section>

        <section className="space-y-3 rounded-2xl bg-white p-5 ring-1 ring-line">
          <h2 className="font-extrabold">Logo or image</h2>
          <button type="button" onClick={() => setPicker(true)} className="w-full rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-navy-800">Upload or choose image</button>
          {text("logoUrl", "Image link", { placeholder: "https://... or /media/12" })}
          {(p.logoUrl.startsWith("http") || p.logoUrl.startsWith("/")) && <img src={p.logoUrl} alt="" className="h-20 w-20 rounded-xl bg-white object-contain ring-1 ring-line" />}
        </section>
      </aside>

      {picker && (
        <div role="dialog" aria-modal="true" aria-label="Choose an image" className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4">
          <div className="my-8 w-full max-w-4xl rounded-2xl bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-extrabold">Choose an image</h2>
              <button type="button" onClick={() => setPicker(false)} className="rounded-lg border border-line px-3 py-1.5 text-sm font-semibold">Close</button>
            </div>
            <MediaManager onSelect={(m: MediaItem) => { set("logoUrl", m.url); setPicker(false); }} />
          </div>
        </div>
      )}
    </div>
  );
}
