export type LengthStatus = "empty" | "short" | "good" | "long";
export type LengthCheck = { length: number; status: LengthStatus; message: string };

// Google gives no official character limits. These are common guidelines, not rules.
export const TITLE_RANGE = { min: 30, max: 60 };
export const DESCRIPTION_RANGE = { min: 70, max: 160 };

function check(text: string, range: { min: number; max: number }, what: string): LengthCheck {
  const length = Array.from(text.trim()).length;
  if (length === 0) return { length, status: "empty", message: `Enter your ${what} to check it.` };
  if (length < range.min) return { length, status: "short", message: `A little short. Around ${range.min} to ${range.max} characters usually works well.` };
  if (length > range.max) return { length, status: "long", message: `Long. Google may cut it off in the results after about ${range.max} characters.` };
  return { length, status: "good", message: `Good length (${range.min} to ${range.max} characters).` };
}

export const checkTitle = (t: string) => check(t, TITLE_RANGE, "title");
export const checkDescription = (d: string) => check(d, DESCRIPTION_RANGE, "description");

/** Shortens text the way a search result would, at a word boundary. */
export function previewText(text: string, maxChars: number): string {
  const t = text.trim().replace(/\s+/g, " ");
  if (Array.from(t).length <= maxChars) return t;
  const cut = Array.from(t).slice(0, maxChars).join("");
  const space = cut.lastIndexOf(" ");
  return `${(space > maxChars * 0.5 ? cut.slice(0, space) : cut).trimEnd()}…`;
}

/** Shows an address the way search results do: example.com › blog › page-name */
export function breadcrumbUrl(url: string): string {
  try {
    const u = new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`);
    const path = u.pathname.split("/").filter(Boolean);
    return [u.hostname.replace(/^www\./, ""), ...path].join(" › ");
  } catch {
    return url;
  }
}
