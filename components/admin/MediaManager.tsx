"use client";

import { useEffect, useRef, useState } from "react";
import { prepareImage } from "../../lib/image-client";

export type MediaItem = { id: number; url: string; sizeBytes: number; width: number | null; height: number | null; originalName: string | null };

const kb = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)} MB` : `${Math.round(n / 1000)} KB`);

/**
 * Upload images and browse the library.
 * With `onSelect` it works as a picker (click an image to use it); without it, it is the full manager.
 */
export function MediaManager({ onSelect }: { onSelect?: (item: MediaItem) => void }) {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState<number | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    try {
      const res = await fetch("/api/admin/media");
      if (res.status === 401) { window.location.href = "/admin/login"; return; }
      const r = (await res.json()) as { ok: boolean; items?: MediaItem[]; error?: string };
      if (r.ok) setItems(r.items ?? []);
      else setError(r.error ?? "Could not load images.");
    } catch {
      setError("Could not reach the server.");
    }
  }
  useEffect(() => { load(); }, []);

  async function onFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusy(true);
    setError("");
    setNote("");
    let uploaded = 0;
    for (const file of Array.from(files).slice(0, 10)) {
      try {
        const img = await prepareImage(file);
        const res = await fetch("/api/admin/media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: img.name, data: img.data, width: img.width, height: img.height }),
        });
        if (res.status === 401) { window.location.href = "/admin/login"; return; }
        const r = (await res.json().catch(() => null)) as { ok: boolean; id?: number; url?: string; error?: string } | null;
        if (!res.ok || !r?.ok) throw new Error(r?.error ?? "Upload failed.");
        uploaded++;
        if (onSelect && r.id && r.url) {
          onSelect({ id: r.id, url: r.url, sizeBytes: img.bytes, width: img.width, height: img.height, originalName: img.name });
          setBusy(false);
          return; // picker: use the first uploaded image right away
        }
      } catch (e) {
        setError(`${file.name}: ${e instanceof Error ? e.message : "Upload failed."}`);
      }
    }
    if (uploaded) setNote(`${uploaded} image${uploaded > 1 ? "s" : ""} uploaded and optimised.`);
    if (fileRef.current) fileRef.current.value = "";
    await load();
    setBusy(false);
  }

  async function copy(item: MediaItem) {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${item.url}`);
      setCopied(item.id);
      setTimeout(() => setCopied((c) => (c === item.id ? null : c)), 2000);
    } catch {
      setError("Could not copy the link.");
    }
  }

  async function remove(id: number) {
    setError("");
    const res = await fetch("/api/admin/media", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    const r = (await res.json().catch(() => null)) as { ok: boolean; error?: string } | null;
    if (res.ok && r?.ok) { setConfirmId(null); await load(); }
    else setError(r?.error ?? "Could not delete the image.");
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <input ref={fileRef} id="media-file" type="file" accept="image/jpeg,image/png,image/webp" multiple={!onSelect} onChange={(e) => onFiles(e.target.files)} className="sr-only" />
        <label htmlFor="media-file" className={`cursor-pointer rounded-xl bg-electric px-5 py-2.5 font-bold text-white hover:bg-blue-600 ${busy ? "pointer-events-none opacity-60" : ""}`}>
          {busy ? "Uploading..." : onSelect ? "Upload new image" : "Upload images"}
        </label>
        <p className="text-sm text-muted">JPG, PNG or WebP. Images are resized to 1600 px wide and converted to WebP automatically.</p>
      </div>

      {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>}
      {note && <p role="status" className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">{note}</p>}

      {items === null ? (
        <p className="mt-6 text-muted">Loading...</p>
      ) : items.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-surface p-6 text-muted">No images yet. Upload your first image.</p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((m) => (
            <li key={m.id} className="rounded-2xl bg-white p-3 ring-1 ring-line">
              {onSelect ? (
                <button type="button" onClick={() => onSelect(m)} className="block w-full text-left">
                  <img src={m.url} alt="" loading="lazy" className="aspect-video w-full rounded-lg bg-slate-100 object-cover" />
                  <span className="mt-2 block truncate text-sm font-semibold">{m.originalName ?? `Image ${m.id}`}</span>
                  <span className="block text-xs text-muted">{m.width}×{m.height} · {kb(m.sizeBytes)}</span>
                  <span className="mt-2 inline-block rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-bold text-white">Use this image</span>
                </button>
              ) : (
                <>
                  <img src={m.url} alt="" loading="lazy" className="aspect-video w-full rounded-lg bg-slate-100 object-cover" />
                  <p className="mt-2 truncate text-sm font-semibold">{m.originalName ?? `Image ${m.id}`}</p>
                  <p className="text-xs text-muted">{m.width}×{m.height} · {kb(m.sizeBytes)} · {m.url}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => copy(m)} className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold hover:bg-slate-50">{copied === m.id ? "Copied" : "Copy link"}</button>
                    {confirmId === m.id ? (
                      <>
                        <button type="button" onClick={() => remove(m.id)} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white">Yes, delete</button>
                        <button type="button" onClick={() => setConfirmId(null)} className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold">Cancel</button>
                      </>
                    ) : (
                      <button type="button" onClick={() => setConfirmId(m.id)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button>
                    )}
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
