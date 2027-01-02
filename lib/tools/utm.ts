export type UtmInput = { url: string; source: string; medium: string; campaign: string; term?: string; content?: string; id?: string };
export type UtmOptions = { lowercase: boolean; spaces: "dash" | "underscore" | "encode" };
export type UtmResult = { ok: true; url: string; warnings: string[] } | { ok: false; error: string };

const clean = (value: string, o: UtmOptions): string => {
  let v = value.trim();
  if (o.lowercase) v = v.toLowerCase();
  if (o.spaces === "dash") v = v.replace(/\s+/g, "-");
  if (o.spaces === "underscore") v = v.replace(/\s+/g, "_");
  return v;
};

/** Adds utm_ tags to a web address. Existing non-utm parts of the address (other parameters, #section) are kept. */
export function buildUtmUrl(input: UtmInput, options: UtmOptions): UtmResult {
  let raw = input.url.trim();
  if (!raw) return { ok: false, error: "Enter the page address you want to track." };
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;

  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return { ok: false, error: "That does not look like a valid web address." };
  }
  if (!u.hostname.includes(".")) return { ok: false, error: "That does not look like a valid web address." };

  const required: [string, string][] = [["source", input.source], ["medium", input.medium], ["campaign", input.campaign]];
  for (const [name, value] of required) {
    if (!value.trim()) return { ok: false, error: `Campaign ${name} is required.` };
  }

  const warnings: string[] = [];
  const utm: [string, string][] = [
    ["utm_source", input.source], ["utm_medium", input.medium], ["utm_campaign", input.campaign],
    ["utm_term", input.term ?? ""], ["utm_content", input.content ?? ""], ["utm_id", input.id ?? ""],
  ];

  const kept = Array.from(u.searchParams.entries()).filter(([k]) => !k.toLowerCase().startsWith("utm_"));
  if (kept.length !== Array.from(u.searchParams.keys()).length) warnings.push("The address already had utm_ tags. They were replaced.");

  const parts: string[] = [];
  if (kept.length) parts.push(new URLSearchParams(kept).toString());
  for (const [k, v] of utm) {
    const value = clean(v, options);
    if (!value) continue;
    if (!options.lowercase && /[A-Z]/.test(value) && k !== "utm_id") warnings.push(`${k} has capital letters. Analytics tools treat "Email" and "email" as different values.`);
    parts.push(`${k}=${encodeURIComponent(value)}`);
  }

  return { ok: true, url: `${u.origin}${u.pathname}?${parts.join("&")}${u.hash}`, warnings: Array.from(new Set(warnings)) };
}
