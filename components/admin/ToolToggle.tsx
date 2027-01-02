"use client";

import { useState } from "react";

export function ToolToggle({ slug, initial }: { slug: string; initial: boolean }) {
  const [enabled, setEnabled] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    setBusy(true);
    setError("");
    const next = !enabled;
    try {
      const res = await fetch("/api/admin/tools", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, enabled: next }) });
      if (res.status === 401) { window.location.href = "/admin/login"; return; }
      const r = (await res.json().catch(() => null)) as { ok: boolean; error?: string } | null;
      if (res.ok && r?.ok) setEnabled(next);
      else setError(r?.error ?? "Could not save.");
    } catch {
      setError("Could not reach the server.");
    }
    setBusy(false);
  }

  return (
    <div className="text-right">
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label={`${enabled ? "Turn off" : "Turn on"} ${slug}`}
        onClick={toggle}
        disabled={busy}
        className={`relative h-7 w-12 rounded-full transition-colors ${enabled ? "bg-emerald-500" : "bg-slate-300"} disabled:opacity-60`}
      >
        <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${enabled ? "left-[1.4rem]" : "left-0.5"}`} />
      </button>
      <p className="mt-1 text-xs font-semibold text-muted">{enabled ? "On" : "Off"}</p>
      {error && <p role="alert" className="text-xs font-semibold text-red-700">{error}</p>}
    </div>
  );
}
