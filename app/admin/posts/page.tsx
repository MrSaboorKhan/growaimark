import Link from "next/link";
import { AdminShell } from "../../../components/admin/AdminShell";
import { getDb } from "../../../lib/db";
import { formatDate, listAllPostsForAdmin } from "../../../lib/blog";
import { requirePageUser } from "../../../lib/admin-page";

export const dynamic = "force-dynamic";

export default async function AdminPostsPage() {
  const user = await requirePageUser("manage_content");
  const posts = await listAllPostsForAdmin(getDb());
  const now = Math.floor(Date.now() / 1000);

  const label = (p: (typeof posts)[number]) => {
    if (p.status === "draft") return { text: "Draft", cls: "bg-slate-100 text-slate-700" };
    if (p.publishedAt && p.publishedAt > now) return { text: `Scheduled · ${formatDate(p.publishedAt)}`, cls: "bg-amber-100 text-amber-800" };
    return { text: "Published", cls: "bg-emerald-100 text-emerald-800" };
  };

  return (
    <AdminShell user={user} active="/admin/posts">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Articles</h1>
          <p className="mt-1 text-muted">{posts.length} {posts.length === 1 ? "article" : "articles"}</p>
        </div>
        <Link href="/admin/posts/new" className="rounded-xl bg-electric px-5 py-3 font-bold text-white hover:bg-blue-600">New article</Link>
      </div>

      {posts.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-white p-6 text-muted ring-1 ring-line">No articles yet. Click &quot;New article&quot; to write the first one.</p>
      ) : (
        <ul className="mt-6 divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
          {posts.map((p) => {
            const l = label(p);
            return (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <Link href={`/admin/posts/${p.id}`} className="font-bold hover:text-electric">{p.title}</Link>
                  <p className="text-sm text-muted">{p.categoryName ?? "No category"} · /blog/{p.slug}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${l.cls}`}>{l.text}</span>
                  <Link href={`/admin/posts/${p.id}`} className="text-sm font-bold text-electric hover:underline">Edit</Link>
                  {p.status !== "draft" && <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-muted hover:underline">View</a>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </AdminShell>
  );
}
