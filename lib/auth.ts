import { and, eq, gt, sql } from "drizzle-orm";
import type { Db } from "./db";
import * as schema from "../db/schema";
import { sha256Hex } from "./security";

export const SESSION_COOKIE = "gam_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7; // 7 days
const now = () => Math.floor(Date.now() / 1000);

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  permissions: string[];
};

function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Creates a session. The browser gets the random token; the database only stores its hash. */
export async function createSession(db: Db, userId: string, ipHash: string | null, userAgent: string | null) {
  const token = randomToken();
  const id = await sha256Hex(token);
  await db.delete(schema.sessions).where(sql`${schema.sessions.expiresAt} < ${now()}`); // tidy up
  await db.insert(schema.sessions).values({
    id,
    userId,
    expiresAt: now() + SESSION_SECONDS,
    ipHash,
    userAgent: userAgent?.slice(0, 300) ?? null,
  });
  return { token, maxAge: SESSION_SECONDS };
}

export async function destroySession(db: Db, token: string) {
  await db.delete(schema.sessions).where(eq(schema.sessions.id, await sha256Hex(token)));
}

/** Returns the signed-in, active user for a session token, or null. */
export async function getUserForToken(db: Db, token: string | undefined | null): Promise<AdminUser | null> {
  if (!token || token.length < 20 || token.length > 100) return null;
  const sessionId = await sha256Hex(token);

  const rows = await db
    .select({
      id: schema.users.id,
      email: schema.users.email,
      name: schema.users.name,
      role: schema.roles.name,
      roleId: schema.users.roleId,
    })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .innerJoin(schema.roles, eq(schema.roles.id, schema.users.roleId))
    .where(and(eq(schema.sessions.id, sessionId), gt(schema.sessions.expiresAt, now()), eq(schema.users.isActive, true)))
    .limit(1);

  const row = rows[0];
  if (!row) return null;

  const perms = await db
    .select({ key: schema.permissions.key })
    .from(schema.rolePermissions)
    .innerJoin(schema.permissions, eq(schema.permissions.id, schema.rolePermissions.permissionId))
    .where(eq(schema.rolePermissions.roleId, row.roleId));

  return { id: row.id, email: row.email, name: row.name, role: row.role, permissions: perms.map((p) => p.key) };
}

export function hasPermission(user: AdminUser, permission: string): boolean {
  return user.permissions.includes(permission);
}

export async function writeAudit(
  db: Db,
  entry: { userId?: string | null; action: string; entityType?: string; entityId?: string; details?: unknown; ipHash?: string | null },
) {
  await db.insert(schema.auditLogs).values({
    userId: entry.userId ?? null,
    action: entry.action,
    entityType: entry.entityType ?? null,
    entityId: entry.entityId ?? null,
    details: entry.details === undefined ? null : JSON.stringify(entry.details),
    ipHash: entry.ipHash ?? null,
  });
}

/** True when there have been too many failed logins from this IP or for this email in 15 minutes. */
export async function isLoginLocked(db: Db, email: string, ipHash: string | null): Promise<boolean> {
  const since = now() - 15 * 60;
  const failed = and(eq(schema.auditLogs.action, "login_failed"), gt(schema.auditLogs.createdAt, since));

  const [byEmail] = await db
    .select({ n: sql<number>`count(*)` })
    .from(schema.auditLogs)
    .where(and(failed, eq(schema.auditLogs.entityId, email)));
  if (byEmail.n >= 10) return true;

  if (ipHash) {
    const [byIp] = await db
      .select({ n: sql<number>`count(*)` })
      .from(schema.auditLogs)
      .where(and(failed, eq(schema.auditLogs.ipHash, ipHash)));
    if (byIp.n >= 5) return true;
  }
  return false;
}

export function sessionCookie(token: string, maxAge: number, secure: boolean): string {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
}

export function clearedSessionCookie(secure: boolean): string {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure ? "; Secure" : ""}`;
}

export function readCookie(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=") || null;
  }
  return null;
}
