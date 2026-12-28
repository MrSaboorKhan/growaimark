"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { renderMarkdown, slugify } from "../../lib/markdown";
import { htmlToMarkdown } from "../../lib/paste";
import { extractShortcodes } from "../../lib/shortcodes";
import { MediaManager, type MediaItem } from "./MediaManager";

export type EditorPost = {
  id: number | null;
  title: string;
  slug: string;
  subtitle: string;
  excerpt: string;
  contentMd: string;
  takeaways: string;
  categoryId: number;
  tags: string; // comma separated
  coverUrl: string;
  coverAlt: string;
  authorName: string;
  status: "draft" | "scheduled" | "published";
  publishedAt: number | null;
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  ogImageUrl: string;
  hasAffiliate: boolean;
  affiliateDisclosure: string;
  featured: boolean;
  editorPick: boolean;
};

type Props = { categories: { id: number; name: string }[]; defaultAuthor: string; initial: EditorPost | null };

const input = "mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-base focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/30";
const label = "block text-sm font-bold";
const hint = "mt-1 text-xs text-muted";

const toLocalInput = (ts: number | null) => {
  if (!ts) return "";
  const d = new Date(ts * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const fromLocalInput = (v: string) => (v ? Math.floor(new Date(v).getTime() / 1000) : null);

export function PostEditor({ categories, defaultAuthor, initial }: Props) {
  const [p, setP] = useState<EditorPost>(
    initial ?? {
      id: null, title: "", slug: "", subtitle: "", excerpt: "", contentMd: "", takeaways: "",
      categoryId: categories[0]?.id ?? 0, tags: "", coverUrl: "", coverAlt: "", authorName: defaultAuthor,
      status: "draft", publishedAt: null, seoTitle: "", metaDescription: "", canonicalUrl: "", ogImageUrl: "",
      hasAffiliate: false, affiliateDisclosure: "", featured: false, editorPick: false,
    },
  );
  const [dateInput, setDateInput] = useState(toLocalInput(initial?.publishedAt ?? null));
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [imageForm, setImageForm] = useState<{ url: string; alt: string; caption: string } | null>(null);
  const [tableForm, setTableForm] = useState<{ cols: number; rows: number } | null>(null);
  const [pasteNote, setPasteNote] = useState<string>("");
  const [picker, setPicker] = useState<null | "cover" | "inline">(null);
  const [productPicker, setProductPicker] = useState(false);
  const [productList, setProductList] = useState<{ slug: string; name: string; category: string; status: string }[] | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function set<K extends keyof EditorPost>(key: K, value: EditorPost[K]) {
    setP((old) => ({ ...old, [key]: value }));
    setDirty(true);
  }

  function onTitle(v: string) {
    set("title", v);
    if (!slugTouched) setP((old) => ({ ...old, title: v, slug: slugify(v) }));
  }

  /* ---- toolbar helpers (work on the selected text) ---- */
  function edit(fn: (value: string, start: number, end: number) => { value: string; start: number; end: number }) {
    const ta = taRef.current;
    if (!ta) return;
    const r = fn(ta.value, ta.selectionStart, ta.selectionEnd);
    set("contentMd", r.value);
    requestAnimationFrame(() => { ta.focus(); ta.setSelectionRange(r.start, r.end); });
  }
  const wrap = (before: string, after: string, placeholder: string) =>
    edit((v, s, e) => {
      const sel = v.slice(s, e) || placeholder;
      return { value: v.slice(0, s) + before + sel + after + v.slice(e), start: s + before.length, end: s + before.length + sel.length };
    });
  const linePrefix = (prefix: string, numbered = false) =>
    edit((v, s, e) => {
      const from = v.lastIndexOf("\n", s - 1) + 1;
      const block = v.slice(from, e) || "Text";
      const out = block.split("\n").map((l, i) => (numbered ? `${i + 1}. ` : prefix) + l).join("\n");
      return { value: v.slice(0, from) + out + v.slice(e), start: from, end: from + out.length };
    });
  const insertBlock = (text: string) =>
    edit((v, s, e) => {
      const ins = `\n\n${text}\n\n`;
      return { value: v.slice(0, s) + ins + v.slice(e), start: s + ins.length, end: s + ins.length };
    });

  const replaceSelection = (text: string) =>
    edit((v, s, e) => ({ value: v.slice(0, s) + text + v.slice(e), start: s + text.length, end: s + text.length }));

  function insertTable() {
    if (!tableForm) return;
    const cols = Math.min(10, Math.max(1, Math.floor(tableForm.cols) || 1));
    const rows = Math.min(50, Math.max(1, Math.floor(tableForm.rows) || 1));
    const line = (cell: (i: number) => string) => `| ${Array.from({ length: cols }, (_, i) => cell(i)).join(" | ")} |`;
    const table = [line((i) => `Heading ${i + 1}`), line(() => "---"), ...Array.from({ length: rows }, () => line(() => " "))].join("\n");
    insertBlock(table);
    setTableForm(null);
    setMsg(null);
  }

  function onPaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    const html = e.clipboardData.getData("text/html");
    if (!html || !/<(h[1-6]|p|table|ul|ol|li|b|strong|i|em|a|div|span|br)[\s>/]/i.test(html)) return; // plain text: normal paste
    let result: ReturnType<typeof htmlToMarkdown>;
    try {
      result = htmlToMarkdown(html);
    } catch {
      return; // could not convert: fall back to a normal paste
    }
    if (!result.markdown) return;
    e.preventDefault();
    replaceSelection(result.markdown);
    const { headings, tables, lists, images } = result.stats;
    const parts = [
      headings ? `${headings} heading${headings > 1 ? "s" : ""}` : "",
      lists ? `${lists} list${lists > 1 ? "s" : ""}` : "",
      tables ? `${tables} table${tables > 1 ? "s" : ""}` : "",
    ].filter(Boolean);
    setPasteNote(
      `Pasted with formatting${parts.length ? ` (${parts.join(", ")})` : ""}.` +
        (images ? ` ${images} image${images > 1 ? "s were" : " was"} not pasted: use the Image button and add a link.` : ""),
    );
  }

  function onPicked(item: MediaItem) {
    if (picker === "cover") set("coverUrl", item.url);
    if (picker === "inline") setImageForm((f) => ({ url: item.url, alt: f?.alt ?? "", caption: f?.caption ?? "" }));
    setPicker(null);
    setMsg(null);
  }

  function insertImage() {
    if (!imageForm) return;
    const url = imageForm.url.trim();
    const alt = imageForm.alt.trim().replace(/[\[\]]/g, "");
    if (!/^https:\/\//i.test(url) && !url.startsWith("/")) return setMsg({ type: "error", text: "The image link must start with https://" });
    if (alt.length < 3) return setMsg({ type: "error", text: "Alt text is required: describe the image in a few words." });
    const caption = imageForm.caption.trim().replace(/"/g, "'");
    insertBlock(`![${alt}](${url}${caption ? ` "${caption}"` : ""})`);
    setImageForm(null);
    setMsg(null);
  }

  const rendered = useMemo(() => {
    if (!preview) return "";
    const { md, codes } = extractShortcodes(p.contentMd);
    return renderMarkdown(md).html.replace(/<p>@@SC(\d+)@@<\/p>/g, (_m, n) => {
      const c = codes[Number(n)];
      const what = c.type === "product" ? `Product card: ${c.slugs[0]}` : `Comparison table: ${c.slugs.join(", ")}`;
      return `<div class="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center text-sm font-semibold text-slate-600">${what} (shown on the live page)</div>`;
    });
  }, [preview, p.contentMd]);

  async function openProducts() {
    setChosen([]);
    setProductPicker(true);
    if (productList) return;
    try {
      const res = await fetch("/api/admin/affiliate");
      const r = (await res.json()) as { ok: boolean; items?: { slug: string; name: string; category: string; status: string }[] };
      setProductList(r.ok ? r.items ?? [] : []);
    } catch {
      setProductList([]);
    }
  }

  function insertProducts(kind: "product" | "compare") {
    insertBlock(`{{${kind}:${chosen.join(",")}}}`);
    if (!p.hasAffiliate) set("hasAffiliate", true);
    setProductPicker(false);
  }

  /* ---- save / delete ---- */
  async function save() {
    setBusy(true);
    setMsg(null);
    setErrors({});
    const publishedAt = p.status === "draft" ? p.publishedAt : fromLocalInput(dateInput);
    const payload = {
      ...(p.id ? { id: p.id } : {}),
      title: p.title, slug: p.slug, subtitle: p.subtitle, excerpt: p.excerpt, contentMd: p.contentMd, takeaways: p.takeaways,
      categoryId: p.categoryId, tags: p.tags.split(",").map((t) => t.trim()).filter(Boolean),
      coverUrl: p.coverUrl, coverAlt: p.coverAlt, authorName: p.authorName, status: p.status, publishedAt,
      seoTitle: p.seoTitle, metaDescription: p.metaDescription, canonicalUrl: p.canonicalUrl, ogImageUrl: p.ogImageUrl,
      hasAffiliate: p.hasAffiliate, affiliateDisclosure: p.affiliateDisclosure, featured: p.featured, editorPick: p.editorPick,
    };
    try {
      const res = await fetch("/api/admin/posts", { method: p.id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (res.status === 401) { window.location.href = "/admin/login"; return; }
      const r = (await res.json().catch(() => null)) as { ok: boolean; id?: number; error?: string; fieldErrors?: Record<string, string> } | null;
      if (res.ok && r?.ok) {
        setDirty(false);
        if (!p.id && r.id) { window.location.href = `/admin/posts/${r.id}`; return; }
        setMsg({ type: "ok", text: "Saved." });
      } else {
        setErrors(r?.fieldErrors ?? {});
        setMsg({ type: "error", text: r?.error ?? "Could not save." });
      }
    } catch {
      setMsg({ type: "error", text: "Could not reach the server." });
    }
    setBusy(false);
  }

  async function remove() {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/posts", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id }) });
      if (res.ok) { setDirty(false); window.location.href = "/admin/posts"; return; }
      setMsg({ type: "error", text: "Could not delete the article." });
    } catch {
      setMsg({ type: "error", text: "Could not reach the server." });
    }
    setBusy(false);
  }

  const err = (k: string) => (errors[k] ? <p role="alert" className="mt-1 text-sm font-semibold text-red-700">{errors[k]}</p> : null);
  const saveLabel = p.status === "draft" ? "Save draft" : p.status === "scheduled" ? "Schedule" : initial?.status === "published" ? "Update" : "Publish";
  const tb = "rounded-lg border border-line bg-white px-2.5 py-1.5 text-sm font-semibold hover:bg-slate-50";

  return (
    <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="min-w-0 space-y-5">
        <div>
          <label htmlFor="title" className={label}>Title</label>
          <input id="title" value={p.title} onChange={(e) => onTitle(e.target.value)} className={`${input} text-xl font-bold`} maxLength={160} />
          {err("title")}
        </div>
        <div>
          <label htmlFor="subtitle" className={label}>Subtitle <span className="font-normal text-muted">(optional)</span></label>
          <input id="subtitle" value={p.subtitle} onChange={(e) => set("subtitle", e.target.value)} className={input} maxLength={240} />
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="content" className={label}>Article (Markdown)</label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setPreview(false)} className={`${tb} ${!preview ? "bg-navy-900 text-white hover:bg-navy-900" : ""}`}>Write</button>
              <button type="button" onClick={() => setPreview(true)} className={`${tb} ${preview ? "bg-navy-900 text-white hover:bg-navy-900" : ""}`}>Preview</button>
            </div>
          </div>

          {!preview && (
            <div className="mt-2 flex flex-wrap gap-1.5" role="toolbar" aria-label="Formatting">
              <button type="button" className={tb} onClick={() => linePrefix("## ")}>H2</button>
              <button type="button" className={tb} onClick={() => linePrefix("### ")}>H3</button>
              <button type="button" className={tb} onClick={() => wrap("**", "**", "bold text")}>Bold</button>
              <button type="button" className={tb} onClick={() => wrap("*", "*", "italic text")}>Italic</button>
              <button type="button" className={tb} onClick={() => wrap("[", "](https://)", "link text")}>Link</button>
              <button type="button" className={tb} onClick={() => linePrefix("- ")}>Bullets</button>
              <button type="button" className={tb} onClick={() => linePrefix("", true)}>Numbers</button>
              <button type="button" className={tb} onClick={() => linePrefix("> ")}>Quote</button>
              <button type="button" className={tb} onClick={() => insertBlock("```\ncode here\n```")}>Code</button>
              <button type="button" className={tb} onClick={() => setTableForm({ cols: 3, rows: 3 })}>Table</button>
              <button type="button" className={tb} onClick={() => setImageForm({ url: "", alt: "", caption: "" })}>Image</button>
              <button type="button" className={tb} onClick={openProducts}>Product</button>
            </div>
          )}

          {tableForm && !preview && (
            <div className="mt-3 space-y-3 rounded-xl border border-line bg-surface p-4">
              <p className="text-sm font-bold">Insert a table at the cursor</p>
              <div className="flex flex-wrap gap-4">
                <label className="text-sm font-semibold">
                  Columns (1 to 10)
                  <input type="number" min={1} max={10} value={tableForm.cols} onChange={(e) => setTableForm({ ...tableForm, cols: Number(e.target.value) })} className={`${input} w-28`} />
                </label>
                <label className="text-sm font-semibold">
                  Rows (1 to 50)
                  <input type="number" min={1} max={50} value={tableForm.rows} onChange={(e) => setTableForm({ ...tableForm, rows: Number(e.target.value) })} className={`${input} w-28`} />
                </label>
              </div>
              <p className="text-xs text-muted">Rows do not include the heading row. To add a row later, add a new line that starts with | and has the same number of | signs.</p>
              <div className="flex gap-2">
                <button type="button" onClick={insertTable} className="rounded-lg bg-electric px-4 py-2 text-sm font-bold text-white">Insert table</button>
                <button type="button" onClick={() => setTableForm(null)} className="rounded-lg border border-line px-4 py-2 text-sm font-semibold">Cancel</button>
              </div>
            </div>
          )}

          {imageForm && !preview && (
            <div className="mt-3 space-y-3 rounded-xl border border-line bg-surface p-4">
              <p className="text-sm font-bold">Insert image at the cursor</p>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => setPicker("inline")} className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-bold text-white">Upload or choose image</button>
                <span className="text-xs text-muted">or paste a link below</span>
              </div>
              <input placeholder="Image link (https://... or /media/12)" value={imageForm.url} onChange={(e) => setImageForm({ ...imageForm, url: e.target.value })} className={input} />
              <input placeholder="Alt text (required): describe the image" value={imageForm.alt} onChange={(e) => setImageForm({ ...imageForm, alt: e.target.value })} className={input} />
              <input placeholder="Caption (optional)" value={imageForm.caption} onChange={(e) => setImageForm({ ...imageForm, caption: e.target.value })} className={input} />
              <div className="flex gap-2">
                <button type="button" onClick={insertImage} className="rounded-lg bg-electric px-4 py-2 text-sm font-bold text-white">Insert</button>
                <button type="button" onClick={() => setImageForm(null)} className="rounded-lg border border-line px-4 py-2 text-sm font-semibold">Cancel</button>
              </div>
            </div>
          )}

          {preview ? (
            <div className="post-body mt-2 min-h-[24rem] rounded-xl border border-line bg-white p-5" dangerouslySetInnerHTML={{ __html: rendered || "<p>Nothing to preview yet.</p>" }} />
          ) : (
            <textarea id="content" ref={taRef} value={p.contentMd} onChange={(e) => set("contentMd", e.target.value)} onPaste={onPaste} rows={24} className={`${input} font-mono text-[15px] leading-relaxed`} placeholder={"## First heading\n\nWrite your article here. Use ## for main headings and ### for sub-headings."} />
          )}
          {err("contentMd")}
          {pasteNote && !preview && <p role="status" className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">{pasteNote}</p>}
          <p className={hint}>Tip: copy from Word or Google Docs and paste here. Headings, bold, lists, links and tables are kept (images are not). To paste as plain text instead, press Ctrl + Shift + V. Raw HTML is not allowed and is shown as plain text. The table of contents is built automatically from your ## and ### headings.</p>
        </div>

        <div>
          <label htmlFor="takeaways" className={label}>Key takeaways <span className="font-normal text-muted">(optional, one per line)</span></label>
          <textarea id="takeaways" value={p.takeaways} onChange={(e) => set("takeaways", e.target.value)} rows={4} className={input} />
        </div>
      </div>

      <aside className="space-y-5">
        <section className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-line">
          <h2 className="font-extrabold">Publish</h2>
          <fieldset>
            <legend className="sr-only">Status</legend>
            <div className="flex flex-wrap gap-3 text-sm font-semibold">
              {(["draft", "published", "scheduled"] as const).map((s) => (
                <label key={s} className="flex items-center gap-1.5 capitalize">
                  <input type="radio" name="status" checked={p.status === s} onChange={() => set("status", s)} /> {s}
                </label>
              ))}
            </div>
          </fieldset>
          {p.status !== "draft" && (
            <div>
              <label htmlFor="pubdate" className={label}>{p.status === "scheduled" ? "Publish at" : "Publication date"}</label>
              <input id="pubdate" type="datetime-local" value={dateInput} onChange={(e) => { setDateInput(e.target.value); setDirty(true); }} className={input} />
              {p.status === "published" && <p className={hint}>Leave empty to publish now.</p>}
              {err("publishedAt")}
            </div>
          )}
          <button type="button" onClick={save} disabled={busy} className="w-full rounded-xl bg-electric px-5 py-3 font-bold text-white hover:bg-blue-600 disabled:cursor-wait disabled:bg-slate-400">
            {busy ? "Saving..." : saveLabel}
          </button>
          {msg && <p role={msg.type === "error" ? "alert" : "status"} className={`rounded-lg px-3 py-2 text-sm font-semibold ${msg.type === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}
          {dirty && !msg && <p className="text-xs text-muted">You have unsaved changes.</p>}
          {initial && initial.status !== "draft" && <a href={`/blog/${initial.slug}`} target="_blank" rel="noopener noreferrer" className="block text-sm font-bold text-electric hover:underline">View live article</a>}
          {p.id && (confirmDelete ? (
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold text-red-700">Delete permanently?</span>
              <button type="button" onClick={remove} disabled={busy} className="rounded-lg bg-red-600 px-3 py-1.5 font-bold text-white">Yes, delete</button>
              <button type="button" onClick={() => setConfirmDelete(false)} className="rounded-lg border border-line px-3 py-1.5 font-semibold">Cancel</button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmDelete(true)} className="text-sm font-semibold text-red-700 hover:underline">Delete article</button>
          ))}
        </section>

        <section className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-line">
          <h2 className="font-extrabold">Details</h2>
          <div>
            <label htmlFor="slug" className={label}>URL slug</label>
            <input id="slug" value={p.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value.toLowerCase()); }} className={input} />
            <p className={hint}>growaimark.com/blog/{p.slug || "..."}</p>
            {err("slug")}
          </div>
          <div>
            <label htmlFor="category" className={label}>Category</label>
            <select id="category" value={p.categoryId} onChange={(e) => set("categoryId", Number(e.target.value))} className={input}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {err("categoryId")}
          </div>
          <div>
            <label htmlFor="tags" className={label}>Tags</label>
            <input id="tags" value={p.tags} onChange={(e) => set("tags", e.target.value)} className={input} placeholder="ppc, tracking, ga4" />
            <p className={hint}>Separate with commas (up to 10).</p>
          </div>
          <div>
            <label htmlFor="excerpt" className={label}>Short description</label>
            <textarea id="excerpt" value={p.excerpt} onChange={(e) => set("excerpt", e.target.value)} rows={3} className={input} maxLength={300} />
            <p className={hint}>{p.excerpt.length}/300. Shown on article cards.</p>
            {err("excerpt")}
          </div>
          <div>
            <label htmlFor="author" className={label}>Author</label>
            <input id="author" value={p.authorName} onChange={(e) => set("authorName", e.target.value)} className={input} />
            {err("authorName")}
          </div>
          <div className="space-y-2 text-sm font-semibold">
            <label className="flex items-center gap-2"><input type="checkbox" checked={p.featured} onChange={(e) => set("featured", e.target.checked)} /> Featured article (top of blog)</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={p.editorPick} onChange={(e) => set("editorPick", e.target.checked)} /> Editor&apos;s pick</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={p.hasAffiliate} onChange={(e) => set("hasAffiliate", e.target.checked)} /> Contains affiliate links (shows disclosure)</label>
          </div>
          <div>
            <label htmlFor="disclosure" className={label}>Disclosure wording <span className="font-normal text-muted">(optional)</span></label>
            <textarea id="disclosure" value={p.affiliateDisclosure} onChange={(e) => set("affiliateDisclosure", e.target.value)} rows={3} className={input} maxLength={400} />
            <p className={hint}>Empty uses the standard wording. The disclosure also appears automatically when the article contains a product card.</p>
          </div>
        </section>

        <section className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-line">
          <h2 className="font-extrabold">Featured image</h2>
          <div>
            <button type="button" onClick={() => setPicker("cover")} className="mb-3 w-full rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-navy-800">Upload or choose image</button>
            <label htmlFor="cover" className={label}>Image link</label>
            <input id="cover" value={p.coverUrl} onChange={(e) => set("coverUrl", e.target.value)} className={input} placeholder="https://..." />
            <p className={hint}>Best size: 1200 × 675 px (16:9). {err("coverUrl")}</p>
          </div>
          <div>
            <label htmlFor="coveralt" className={label}>Alt text</label>
            <input id="coveralt" value={p.coverAlt} onChange={(e) => set("coverAlt", e.target.value)} className={input} />
            {err("coverAlt")}
          </div>
          {(p.coverUrl.startsWith("http") || p.coverUrl.startsWith("/")) && <img src={p.coverUrl} alt="" className="aspect-video w-full rounded-lg bg-slate-100 object-cover" />}
        </section>

        <section className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-line">
          <h2 className="font-extrabold">SEO</h2>
          <div>
            <label htmlFor="seotitle" className={label}>SEO title</label>
            <input id="seotitle" value={p.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} className={input} />
            <p className={hint}>{p.seoTitle.length} characters. Around 50 to 60 works well. Empty uses the article title.</p>
          </div>
          <div>
            <label htmlFor="metadesc" className={label}>Meta description</label>
            <textarea id="metadesc" value={p.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} rows={3} className={input} />
            <p className={hint}>{p.metaDescription.length} characters. Around 140 to 160 works well. Empty uses the short description.</p>
          </div>
          <div>
            <label htmlFor="canonical" className={label}>Canonical URL <span className="font-normal text-muted">(optional)</span></label>
            <input id="canonical" value={p.canonicalUrl} onChange={(e) => set("canonicalUrl", e.target.value)} className={input} />
            {err("canonicalUrl")}
          </div>
          <div>
            <label htmlFor="og" className={label}>Social sharing image <span className="font-normal text-muted">(optional)</span></label>
            <input id="og" value={p.ogImageUrl} onChange={(e) => set("ogImageUrl", e.target.value)} className={input} />
            <p className={hint}>Empty uses the featured image.</p>
            {err("ogImageUrl")}
          </div>
        </section>
      </aside>
      {productPicker && (
        <div role="dialog" aria-modal="true" aria-label="Insert a recommended tool" className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4">
          <div className="my-8 w-full max-w-xl rounded-2xl bg-white p-6">
            <h2 className="text-xl font-extrabold">Insert a recommended tool</h2>
            <p className="mt-1 text-sm text-muted">Pick one product for a card, or 2 to 6 for a comparison table.</p>
            {productList === null ? <p className="mt-4 text-muted">Loading...</p> : productList.length === 0 ? (
              <p className="mt-4 rounded-xl bg-surface p-4 text-muted">No products yet. Add one in <a href="/admin/affiliate" className="font-bold text-electric">Affiliate Manager</a> first.</p>
            ) : (
              <ul className="mt-4 max-h-80 space-y-2 overflow-y-auto">
                {productList.map((pr) => (
                  <li key={pr.slug}>
                    <label className={`flex items-center gap-3 rounded-xl border border-line p-3 ${pr.status !== "active" ? "opacity-50" : ""}`}>
                      <input type="checkbox" disabled={pr.status !== "active"} checked={chosen.includes(pr.slug)} onChange={(e) => setChosen((c) => (e.target.checked ? [...c, pr.slug].slice(0, 6) : c.filter((s) => s !== pr.slug)))} />
                      <span><span className="font-bold">{pr.name}</span> <span className="text-sm text-muted">{pr.category}{pr.status !== "active" ? " (inactive: activate it first)" : ""}</span></span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" disabled={chosen.length !== 1} onClick={() => insertProducts("product")} className="rounded-lg bg-electric px-4 py-2 text-sm font-bold text-white disabled:bg-slate-300">Insert product card</button>
              <button type="button" disabled={chosen.length < 2} onClick={() => insertProducts("compare")} className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-bold text-white disabled:bg-slate-300">Insert comparison table</button>
              <button type="button" onClick={() => setProductPicker(false)} className="rounded-lg border border-line px-4 py-2 text-sm font-semibold">Cancel</button>
            </div>
          </div>
        </div>
      )}
      {picker && (
        <div role="dialog" aria-modal="true" aria-label="Choose an image" className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4">
          <div className="my-8 w-full max-w-4xl rounded-2xl bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-extrabold">Choose an image</h2>
              <button type="button" onClick={() => setPicker(null)} className="rounded-lg border border-line px-3 py-1.5 text-sm font-semibold">Close</button>
            </div>
            <MediaManager onSelect={onPicked} />
          </div>
        </div>
      )}
    </div>
  );
}
