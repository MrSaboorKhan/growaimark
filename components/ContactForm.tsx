"use client";

import Link from "next/link";
import { useState } from "react";
import { services } from "../lib/services";

type Errors = Partial<Record<"name" | "email" | "message" | "service" | "form", string>>;
type Status = "idle" | "sending" | "sent";

const field =
  "mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink placeholder:text-slate-400 focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/30";

export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const value = (k: string) => String(data.get(k) ?? "").trim();

    const next: Errors = {};
    if (value("name").length < 2) next.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email"))) next.email = "Enter a valid email address.";
    if (value("message").length < 10) next.message = "Tell us a little more (at least 10 characters).";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: value("name"),
          email: value("email"),
          business: value("business"),
          service: value("service"),
          message: value("message"),
          website: value("website"),
        }),
      });
      const result = (await res.json().catch(() => null)) as
        | { ok: boolean; error?: string; fieldErrors?: Errors }
        | null;

      if (res.ok && result?.ok) {
        form.reset();
        setStatus("sent");
        return;
      }
      setErrors({ ...(result?.fieldErrors ?? {}), form: result?.error ?? "Could not send your message. Please try again." });
      setStatus("idle");
    } catch {
      setErrors({ form: "Could not reach the server. Check your connection and try again." });
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="rounded-3xl border border-line bg-surface p-8">
        <h2 className="text-2xl font-extrabold">Message sent</h2>
        <p className="mt-3 text-lg text-muted">Thank you. We have received your message and will reply by email.</p>
        <button type="button" onClick={() => setStatus("idle")} className="mt-6 font-bold text-electric hover:underline">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div>
        <label htmlFor="name" className="font-semibold">Full name</label>
        <input id="name" name="name" type="text" autoComplete="name" className={field} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-err" : undefined} />
        {errors.name && <p id="name-err" role="alert" className="mt-1.5 text-sm text-red-600">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="email" className="font-semibold">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" className={field} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-err" : undefined} />
        {errors.email && <p id="email-err" role="alert" className="mt-1.5 text-sm text-red-600">{errors.email}</p>}
      </div>

      <div>
        <label htmlFor="business" className="font-semibold">Business name <span className="font-normal text-muted">(optional)</span></label>
        <input id="business" name="business" type="text" autoComplete="organization" className={field} />
      </div>

      <div>
        <label htmlFor="service" className="font-semibold">Service you are interested in</label>
        <select id="service" name="service" defaultValue="" className={field}>
          <option value="">Not sure yet</option>
          {services.map((s) => (
            <option key={s.slug} value={s.title}>{s.title}</option>
          ))}
        </select>
        {errors.service && <p role="alert" className="mt-1.5 text-sm text-red-600">{errors.service}</p>}
      </div>

      <div>
        <label htmlFor="message" className="font-semibold">Message</label>
        <textarea id="message" name="message" rows={5} className={field} aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-err" : undefined} />
        {errors.message && <p id="message-err" role="alert" className="mt-1.5 text-sm text-red-600">{errors.message}</p>}
      </div>

      {/* Honeypot field: hidden from people, visible to simple bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {errors.form && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{errors.form}</p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded-xl bg-electric px-7 py-3.5 font-bold text-white transition-colors hover:bg-blue-600 disabled:cursor-wait disabled:bg-slate-400"
      >
        {status === "sending" ? "Sending..." : "Send message"}
      </button>
      <p className="text-sm text-muted">
        We use the details you send only to reply to you. See our{" "}
        <Link href="/privacy" className="font-semibold text-electric hover:underline">Privacy Policy</Link>.
      </p>
    </form>
  );
}
