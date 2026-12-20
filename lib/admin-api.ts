import { getDb } from "./db";
import { getUserForToken, hasPermission, readCookie, SESSION_COOKIE, type AdminUser } from "./auth";
import { isSameOrigin } from "./security";

export function json(body: Record<string, unknown>, status = 200, headers?: Record<string, string>) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

/**
 * Every admin API route calls this first. It checks the request really comes from our own site,
 * that the user is signed in, and that they hold the required permission. It does not trust the UI.
 */
export async function requireAdmin(
  request: Request,
  permission: string,
): Promise<{ user: AdminUser } | { error: Response }> {
  if (!isSameOrigin(request)) return { error: json({ ok: false, error: "Request not allowed." }, 403) };

  if (request.method !== "GET" && !(request.headers.get("content-type") ?? "").includes("application/json")) {
    return { error: json({ ok: false, error: "Unsupported request." }, 415) };
  }

  const token = readCookie(request.headers.get("cookie"), SESSION_COOKIE);
  const user = await getUserForToken(getDb(), token);
  if (!user) return { error: json({ ok: false, error: "Please sign in again." }, 401) };
  if (!hasPermission(user, permission)) return { error: json({ ok: false, error: "You do not have permission to do that." }, 403) };
  return { user };
}
