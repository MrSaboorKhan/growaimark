import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb, schema } from "../../../../lib/db";
import { fakeVerify, verifyPassword } from "../../../../lib/password";
import { createSession, isLoginLocked, sessionCookie, writeAudit } from "../../../../lib/auth";
import { hashClientIp, isSameOrigin } from "../../../../lib/security";
import { json } from "../../../../lib/admin-api";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
});

const GENERIC_FAIL = "Incorrect email or password.";

export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) return json({ ok: false, error: "Request not allowed." }, 403);
    if (!(request.headers.get("content-type") ?? "").includes("application/json")) {
      return json({ ok: false, error: "Unsupported request." }, 415);
    }

    const raw = await request.text();
    if (raw.length > 2000) return json({ ok: false, error: "Request too large." }, 413);

    let payload: unknown;
    try { payload = JSON.parse(raw); } catch { return json({ ok: false, error: "Invalid request." }, 400); }

    const parsed = loginSchema.safeParse(payload);
    if (!parsed.success) return json({ ok: false, error: GENERIC_FAIL }, 401);
    const { email, password } = parsed.data;

    const db = getDb();
    const ipHash = await hashClientIp(request);

    if (await isLoginLocked(db, email, ipHash)) {
      return json({ ok: false, error: "Too many failed attempts. Please wait 15 minutes and try again." }, 429);
    }

    const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);

    let valid = false;
    if (user && user.isActive) {
      valid = await verifyPassword(password, user.passwordHash);
    } else {
      await fakeVerify(password);
    }

    if (!user || !valid) {
      await writeAudit(db, { action: "login_failed", entityType: "login", entityId: email, ipHash });
      return json({ ok: false, error: GENERIC_FAIL }, 401);
    }

    const session = await createSession(db, user.id, ipHash, request.headers.get("user-agent"));
    await db.update(schema.users).set({ lastLoginAt: Math.floor(Date.now() / 1000) }).where(eq(schema.users.id, user.id));
    await writeAudit(db, { userId: user.id, action: "login", entityType: "user", entityId: user.id, ipHash });

    const secure = new URL(request.url).protocol === "https:";
    return json({ ok: true }, 200, { "Set-Cookie": sessionCookie(session.token, session.maxAge, secure) });
  } catch (error) {
    console.error("admin login failed", error);
    return json({ ok: false, error: "Something went wrong. Please try again." }, 500);
  }
}
