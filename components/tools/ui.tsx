"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";

export const fieldClass =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink placeholder:text-slate-400 focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/30";
export const labelClass = "block text-sm font-bold";
export const btnClass = "rounded-lg border border-line bg-white px-3.5 py-2 text-sm font-semibold hover:bg-slate-50";
export const btnPrimary = "rounded-lg bg-electric px-4 py-2 text-sm font-bold text-white hover:bg-blue-600";

/** Counts one use of the tool per visit (a plain number, no text and no personal data). */
export function useToolTracking(slug: string) {
  const sent = useRef(false);
  return useCallback(() => {
    if (sent.current) return;
    sent.current = true;
    try {
      const key = `gam-tool-${slug}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* storage blocked: still count once for this page view */
    }
    fetch("/api/tools/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug }), keepalive: true }).catch(() => {});
  }, [slug]);
}

export function CopyButton({ text, label = "Copy", disabled }: { text: string; label?: string; disabled?: boolean }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  }
  return (
    <button type="button" onClick={copy} disabled={disabled || !text} className={`${btnPrimary} disabled:cursor-not-allowed disabled:bg-slate-300`}>
      {state === "copied" ? "Copied" : state === "failed" ? "Press Ctrl + C" : label}
    </button>
  );
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-xl bg-surface p-4">
      <dt className="text-sm font-semibold text-muted">{label}</dt>
      <dd className="mt-1 text-2xl font-extrabold tabular-nums">{value}</dd>
    </div>
  );
}
