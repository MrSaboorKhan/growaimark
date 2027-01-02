import { AdminShell } from "../../../components/admin/AdminShell";
import { ToolToggle } from "../../../components/admin/ToolToggle";
import { getDb } from "../../../lib/db";
import { getDisabledSlugs, getUsageStats } from "../../../lib/tools/data";
import { tools } from "../../../lib/tools/registry";
import { requirePageUser } from "../../../lib/admin-page";

export const dynamic = "force-dynamic";

export default async function AdminToolsPage() {
  const user = await requirePageUser("manage_content");
  const db = getDb();
  const [disabled, usage] = await Promise.all([getDisabledSlugs(db), getUsageStats(db)]);
  return (
    <AdminShell user={user} active="/admin/tools">
      <h1 className="text-2xl font-extrabold">Free tools</h1>
      <p className="mt-1 text-muted">Switch a tool off to hide it from the website. Its page then shows "not found".</p>
      <p className="mt-4 rounded-xl bg-white p-4 text-sm text-slate-700 ring-1 ring-line">
        <strong>Uses</strong> are counted once per visitor per tool per visit, by a small counter with no personal data. Bots are ignored. It is a good guide, not an exact figure.
      </p>
      <ul className="mt-6 divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
        {tools.map((t) => {
          const u = usage.get(t.slug);
          return (
            <li key={t.slug} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="font-bold">{t.name} <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">Free</span></p>
                <p className="text-sm text-muted">{t.category} · /tools/{t.slug} · {u?.last30 ?? 0} uses (30 days) · {u?.total ?? 0} total</p>
              </div>
              <div className="flex items-center gap-5">
                <a href={`/tools/${t.slug}`} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-electric hover:underline">View</a>
                <ToolToggle slug={t.slug} initial={!disabled.has(t.slug)} />
              </div>
            </li>
          );
        })}
      </ul>
    </AdminShell>
  );
}
