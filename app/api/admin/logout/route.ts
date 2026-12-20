import { getDb } from "../../../../lib/db";
import { clearedSessionCookie, destroySession, getUserForToken, readCookie, SESSION_COOKIE, writeAudit } from "../../../../lib/auth";
import { hashClientIp, isSameOrigin } from "../../../../lib/security";
import { json } from "../../../../lib/admin-api";

export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) return json({ ok: false, error: "Request not allowed." }, 403);
    const db = getDb();
    const token = readCookie(request.headers.get("cookie"), SESSION_COOKIE);
    if (token) {
      const user = await getUserForToken(db, token);
      await destroySession(db, token);
      if (user) await writeAudit(db, { userId: user.id, action: "logout", entityType: "user", entityId: user.id, ipHash: await hashClientIp(request) });
    }
    const secure = new URL(request.url).protocol === "https:";
    return json({ ok: true }, 200, { "Set-Cookie": clearedSessionCookie(secure) });
  } catch (error) {
    console.error("admin logout failed", error);
    return json({ ok: false, error: "Something went wrong." }, 500);
  }
}
