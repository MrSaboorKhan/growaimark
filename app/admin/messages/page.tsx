import { desc } from "drizzle-orm";
import { AdminShell } from "../../../components/admin/AdminShell";
import { SubmissionsTable } from "../../../components/admin/SubmissionsTable";
import { getDb, schema } from "../../../lib/db";
import { requirePageUser } from "../../../lib/admin-page";
import { hasPermission } from "../../../lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const user = await requirePageUser("view_submissions");
  const rows = await getDb()
    .select({
      id: schema.contactSubmissions.id,
      name: schema.contactSubmissions.name,
      email: schema.contactSubmissions.email,
      business: schema.contactSubmissions.business,
      service: schema.contactSubmissions.service,
      message: schema.contactSubmissions.message,
      status: schema.contactSubmissions.status,
      createdAt: schema.contactSubmissions.createdAt,
    })
    .from(schema.contactSubmissions)
    .orderBy(desc(schema.contactSubmissions.createdAt))
    .limit(200);

  return (
    <AdminShell user={user} active="/admin/messages">
      <h1 className="text-2xl font-extrabold">Messages</h1>
      <p className="mt-1 text-muted">Contact form submissions, newest first (latest 200).</p>
      <SubmissionsTable rows={rows} canDelete={hasPermission(user, "delete_submissions")} />
    </AdminShell>
  );
}
