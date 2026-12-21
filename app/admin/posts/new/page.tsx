import { AdminShell } from "../../../../components/admin/AdminShell";
import { PostEditor } from "../../../../components/admin/PostEditor";
import { getDb } from "../../../../lib/db";
import { getCategories } from "../../../../lib/blog";
import { requirePageUser } from "../../../../lib/admin-page";

export const dynamic = "force-dynamic";

export default async function NewPostPage() {
  const user = await requirePageUser("manage_content");
  const categories = await getCategories(getDb());
  return (
    <AdminShell user={user} active="/admin/posts">
      <h1 className="text-2xl font-extrabold">New article</h1>
      <PostEditor categories={categories.map((c) => ({ id: c.id, name: c.name }))} defaultAuthor={user.name} initial={null} />
    </AdminShell>
  );
}
