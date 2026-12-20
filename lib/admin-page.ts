import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "./db";
import { getUserForToken, hasPermission, SESSION_COOKIE, type AdminUser } from "./auth";

/** Used at the top of every admin page. Sends visitors who are not allowed in to the login page. */
export async function requirePageUser(permission: string): Promise<AdminUser> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const user = await getUserForToken(getDb(), token);
  if (!user || !hasPermission(user, permission)) redirect("/admin/login");
  return user;
}

export async function getOptionalUser(): Promise<AdminUser | null> {
  const store = await cookies();
  return getUserForToken(getDb(), store.get(SESSION_COOKIE)?.value);
}
