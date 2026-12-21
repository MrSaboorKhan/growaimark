"use client";

import { useState } from "react";

type Row = {
  id: number;
  name: string;
  email: string;
  business: string | null;
  service: string | null;
  message: string;
  status: string;
  createdAt: number;
};

const statuses = ["new", "read", "replied", "archived"] as const;

export function SubmissionsTable({ rows: initial, canDelete }: { rows: Row[]; canDelete: boolean }) {
  const [rows, setRows] = useState(initial);
  const [filter, setFilter] = useState<string>("all");
  const [openId, setOpenId] = useState<number | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const visible = filter === "all" ? rows : rows.filter((r) => r.status === filter);

  async function call(method: "PATCH" | "DELETE", body: object): Promise<boolean> {
    setError("");
    try {
      const res = await fetch("/api/admin/submissions", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return false;
      }
      const result = (await res.json().catch(() => null)) as { ok: boolean; error?: string } | null;
      if (res.ok && result?.ok) return true;
      setError(result?.error ?? "Something went wrong.");
    } catch {
      setError("Could not reach the server.");
    }
    return false;
  }

  async function setStatus(id: number, status: string) {
    if (await call("PATCH", { id, status })) setRows((rs) => rs.map((r) => (r.id === id ? { ...r, status } : r)));
  }

  async function remove(id: number) {
    if (await call("DELETE", { id })) {
      setRows((rs) => rs.filter((r) => r.id !== id));
      setConfirmId(null);
      setOpenId(null);
    }
  }

  async function toggle(row: Row) {
    const opening = openId !== row.id;
    setOpenId(opening ? row.id : null);
    setConfirmId(null);
    if (opening && row.status === "new") await setStatus(row.id, "read");
  }

  async function copyEmail(id: number, email: string) {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedId(id);
      setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 2000);
    } catch {
      setError("Could not copy. Please select the email address and copy it manually.");
    }
  }

  const count = (s: string) => (s === "all" ? rows.length : rows.filter((r) => r.status === s).length);

  return (
    <div className="mt-6">
      <div role="tablist" aria-label="Filter by status" className="flex flex-wrap gap-2">
        {["all", ...statuses].map((s) => (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={filter === s}
            onClick={() => setFilter(s)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize ${filter === s ? "bg-navy-900 text-white" : "bg-white text-navy-800 ring-1 ring-line"}`}
          >
            {s} ({count(s)})
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}

      {visible.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-white p-6 text-muted ring-1 ring-line">No messages in this view.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {visible.map((r) => (
            <li key={r.id} className="rounded-2xl bg-white ring-1 ring-line">
              <button type="button" onClick={() => toggle(r)} aria-expanded={openId === r.id} className="flex w-full flex-wrap items-center justify-between gap-2 p-4 text-left">
                <span className="min-w-0">
                  <span className={`block ${r.status === "new" ? "font-extrabold" : "font-semibold"}`}>{r.name}</span>
                  <span className="block break-all text-sm text-muted">{r.email}{r.service ? ` · ${r.service}` : ""}</span>
                </span>
                <span className="flex items-center gap-3 text-sm">
                  <time suppressHydrationWarning dateTime={new Date(r.createdAt * 1000).toISOString()} className="text-muted">
                    {new Date(r.createdAt * 1000).toLocaleString()}
                  </time>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold capitalize">{r.status}</span>
                </span>
              </button>

              {openId === r.id && (
                <div className="border-t border-line p-4">
                  {r.business && <p className="text-sm text-muted">Business: <span className="font-semibold text-ink">{r.business}</span></p>}
                  <p className="mt-2 whitespace-pre-wrap break-words text-base leading-relaxed">{r.message}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <a
                      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(r.email)}&su=${encodeURIComponent("Re: your message to GrowAiMark")}&body=${encodeURIComponent(`Hi ${r.name},\n\n`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-electric px-4 py-2 text-sm font-bold text-white hover:bg-blue-600"
                    >
                      Reply in Gmail
                    </a>
                    <button
                      type="button"
                      onClick={() => copyEmail(r.id, r.email)}
                      className="rounded-lg border border-line px-3 py-2 text-sm font-semibold hover:bg-slate-50"
                    >
                      {copiedId === r.id ? "Copied" : "Copy email"}
                    </button>
                    <a
                      href={`mailto:${r.email}?subject=${encodeURIComponent("Re: your message to GrowAiMark")}`}
                      className="text-sm font-semibold text-electric hover:underline"
                    >
                      Open in mail app
                    </a>
                    <label className="text-sm font-semibold">
                      Status{" "}
                      <select value={r.status} onChange={(e) => setStatus(r.id, e.target.value)} className="ml-1 rounded-lg border border-line bg-white px-2 py-1.5 capitalize">
                        {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </label>
                    {canDelete && (confirmId === r.id ? (
                      <span className="flex items-center gap-2 text-sm">
                        <span className="font-semibold text-red-700">Delete permanently?</span>
                        <button type="button" onClick={() => remove(r.id)} className="rounded-lg bg-red-600 px-3 py-1.5 font-bold text-white">Yes, delete</button>
                        <button type="button" onClick={() => setConfirmId(null)} className="rounded-lg border border-line px-3 py-1.5 font-semibold">Cancel</button>
                      </span>
                    ) : (
                      <button type="button" onClick={() => setConfirmId(r.id)} className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50">Delete</button>
                    ))}
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
