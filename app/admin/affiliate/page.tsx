import Link from "next/link";
import { AdminShell } from "../../../components/admin/AdminShell";
import { getDb } from "../../../lib/db";
import { listProductsAdmin } from "../../../lib/affiliate-db";
import { requirePageUser } from "../../../lib/admin-page";

export const dynamic = "force-dynamic";

export default async function AdminAffiliatePage() {
  const user = await requirePageUser("manage_content");
  const products = await listProductsAdmin(getDb());
  return (
    <AdminShell user={user} active="/admin/affiliate">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Affiliate Manager</h1>
          <p className="mt-1 text-muted">Recommended tools you can place inside articles.</p>
        </div>
        <Link href="/admin/affiliate/new" className="rounded-xl bg-electric px-5 py-3 font-bold text-white hover:bg-blue-600">Add product</Link>
      </div>

      <p className="mt-4 rounded-xl bg-white p-4 text-sm text-slate-700 ring-1 ring-line">
        <strong>Clicks</strong> are counted by GrowAiMark when a visitor uses a &quot;Visit Website&quot; button (bots are ignored). They are not sales. Conversions and commissions come from your affiliate network&apos;s own dashboard, and are not shown here.
      </p>

      {products.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-white p-6 text-muted ring-1 ring-line">No products yet. Add one only after you have been approved by its affiliate program.</p>
      ) : (
        <ul className="mt-6 divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
          {products.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <Link href={`/admin/affiliate/${p.id}`} className="font-bold hover:text-electric">{p.name}</Link>
                <p className="text-sm text-muted">{p.category}{p.networkName ? ` · ${p.networkName}` : ""} · <code>{`{{product:${p.slug}}}`}</code></p>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-muted">{p.clicks30} clicks (30 days) · {p.clicksTotal} total</span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${p.status === "active" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`}>{p.status === "active" ? "Active" : "Inactive"}</span>
                <Link href={`/admin/affiliate/${p.id}`} className="font-bold text-electric hover:underline">Edit</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
