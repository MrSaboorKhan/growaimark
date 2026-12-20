/** SHA-256 hash (hex) using the Web Crypto API available on Cloudflare Workers. */
export async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Hash of the visitor IP. We store only this hash (never the raw address) for rate limiting
 * and abuse review. Returns null when no IP header exists (local development).
 */
export async function hashClientIp(request: Request): Promise<string | null> {
  const ip = request.headers.get("cf-connecting-ip");
  if (!ip) return null;
  return sha256Hex(`growaimark|${ip}`);
}

/** True when the Origin header (if present) points to the same host as the request. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // non-browser or same-origin GET-style requests
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}
