"use client";

import { useState } from "react";

const field = "mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-base focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/30";

export function LoginForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: String(data.get("email") ?? ""), password: String(data.get("password") ?? "") }),
      });
      const result = (await res.json().catch(() => null)) as { ok: boolean; error?: string } | null;
      if (res.ok && result?.ok) {
        window.location.href = "/admin";
        return;
      }
      setError(result?.error ?? "Could not sign in. Please try again.");
    } catch {
      setError("Could not reach the server. Check your connection.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <label htmlFor="email" className="font-semibold">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={field} />
      </div>
      <div>
        <label htmlFor="password" className="font-semibold">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={field} />
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
      <button type="submit" disabled={busy} className="w-full rounded-xl bg-electric px-6 py-3.5 font-bold text-white hover:bg-blue-600 disabled:cursor-wait disabled:bg-slate-400">
        {busy ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
