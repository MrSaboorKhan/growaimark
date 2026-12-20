import { and, eq, gt, sql } from "drizzle-orm";
import { getDb, schema } from "../../../lib/db";
import { contactSchema } from "../../../lib/validation";
import { hashClientIp, isSameOrigin } from "../../../lib/security";

const MAX_BODY_BYTES = 10_000;
const MAX_PER_HOUR = 5;

function json(body: Record<string, unknown>, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) {
      return json({ ok: false, error: "Request not allowed." }, 403);
    }

    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return json({ ok: false, error: "Message is too large." }, 413);
    }

    let payload: unknown;
    try {
      payload = JSON.parse(raw);
    } catch {
      return json({ ok: false, error: "Invalid request." }, 400);
    }

    const parsed = contactSchema.safeParse(payload);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      return json({ ok: false, error: "Please check the highlighted fields.", fieldErrors }, 422);
    }

    const data = parsed.data;

    // Honeypot filled in: pretend success, store nothing.
    if (data.website) {
      return json({ ok: true }, 201);
    }

    const db = getDb();
    const ipHash = await hashClientIp(request);

    // Simple per-IP rate limit (skipped in local development where no IP header exists).
    if (ipHash) {
      const since = Math.floor(Date.now() / 1000) - 3600;
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)` })
        .from(schema.contactSubmissions)
        .where(and(eq(schema.contactSubmissions.ipHash, ipHash), gt(schema.contactSubmissions.createdAt, since)));
      if (count >= MAX_PER_HOUR) {
        return json({ ok: false, error: "Too many messages from your connection. Please try again later." }, 429);
      }
    }

    await db.insert(schema.contactSubmissions).values({
      name: data.name,
      email: data.email,
      business: data.business || null,
      service: data.service || null,
      message: data.message,
      ipHash,
      userAgent: (request.headers.get("user-agent") ?? "").slice(0, 300) || null,
    });

    return json({ ok: true }, 201);
  } catch (error) {
    console.error("contact submit failed", error);
    return json({ ok: false, error: "Something went wrong on our side. Please try again in a moment." }, 500);
  }
}
