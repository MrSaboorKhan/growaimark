import Link from "next/link";
import { desc, eq, gt, sql } from "drizzle-orm";
import { AdminShell } from "../../components/admin/AdminShell";
import { getDb, schema } from "../../lib/db";
import { requirePageUser } from "../../lib/admin-page";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await requirePageUser("view_submissions");
  const db = getDb();
  const weekAgo = Math.floor(Date.now() / 1000) - 7 * 24 * 3600;

  const [[total], [fresh], [lastWeek], recent] = await Promise.all([
    db.select({ n: sql<number>`count(*)` }).from(schema.contactSubmissions),
    db.select({ n: sql<number>`count(*)` }).from(schema.contactSubmissions).where(eq(schema.contactSubmissions.status, "new")),
    db.select({ n: sql<number>`count(*)` }).from(schema.contactSubmissions).where(gt(schema.contactSubmissions.createdAt, weekAgo)),
    db.select().from(schema.contactSubmissions).orderBy(desc(schema.contactSubmissions.createdAt)).limit(5),
  ]);

  const stats = [
    { label: "Total messages", value: total.n },
    { label: "New (unread)", value: fresh.n },
    { label: "Last 7 days", value: lastWeek.n },
  ];

  return (
    <AdminShell user={user} active="/admin">
      <h1 className="text-2xl font-extrabold">Dashboard</h1>
      <p className="mt-1 text-muted">Figures come straight from the database.</p>

      <dl className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-white p-5 ring-1 ring-line">
            <dt className="text-sm font-semibold text-muted">{s.label}</dt>
            <dd className="mt-1 text-4xl font-extrabold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-8 rounded-2xl bg-white p-5 ring-1 ring-line">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Latest messages</h2>
          <Link href="/admin/messages" className="text-sm font-bold text-electric hover:underline">View all</Link>
        </div>
        {recent.length === 0 ? (
          <p className="mt-4 text-muted">No messages yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {recent.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div className="min-w-0">
                  <p className="font-semibold">{m.name} <span className="font-normal text-muted">({m.email})</span></p>
                  <p className="truncate text-sm text-muted">{m.message}</p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold capitalize">{m.status}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminShell>
  );
}
