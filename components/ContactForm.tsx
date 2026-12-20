"use client";

import { useState } from "react";
import { services } from "../lib/services";
import { site } from "../lib/site";

type Errors = Partial<Record<"name" | "email" | "message", string>>;

const field =
  "mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink placeholder:text-slate-400 focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/30";

export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [opened, setOpened] = useState(false);
  const enabled = Boolean(site.contactEmail);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const business = String(data.get("business") ?? "").trim();
    const service = String(data.get("service") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const next: Errors = {};
    if (name.length < 2) next.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    if (message.length < 10) next.message = "Tell us a little more (at least 10 characters).";
    setErrors(next);
    if (Object.keys(next).length > 0 || !enabled) return;

    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      business ? `Business: ${business}` : "",
      service ? `Service: ${service}` : "",
      "",
      message,
    ]
      .filter((l, i) => l !== "" || i > 3)
      .join("\n");

    window.location.href = `mailto:${site.contactEmail}?subject=${encodeURIComponent(
      `New inquiry from ${name}`,
    )}&body=${encodeURIComponent(body)}`;
    setOpened(true);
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
      </div>

      <div>
        <label htmlFor="message" className="font-semibold">Message</label>
        <textarea id="message" name="message" rows={5} className={field} aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-err" : undefined} />
        {errors.message && <p id="message-err" role="alert" className="mt-1.5 text-sm text-red-600">{errors.message}</p>}
      </div>

      <button
        type="submit"
        disabled={!enabled}
        className="rounded-xl bg-electric px-7 py-3.5 font-bold text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        Send message
      </button>

      {!enabled && (
        <p role="status" className="text-sm text-muted">
          The contact form is being set up. Please check back soon.
        </p>
      )}
      {opened && (
        <p role="status" className="text-sm text-muted">
          Your email app should now be open with your message ready. Press send there to reach us.
        </p>
      )}
    </form>
  );
}
