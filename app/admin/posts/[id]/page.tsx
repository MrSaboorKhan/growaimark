import { notFound } from "next/navigation";
import { AdminShell } from "../../../../components/admin/AdminShell";
import { PostEditor, type EditorPost } from "../../../../components/admin/PostEditor";
import { getDb } from "../../../../lib/db";
import { getCategories, getPostForEdit } from "../../../../lib/blog";
import { requirePageUser } from "../../../../lib/admin-page";

export const dynamic = "force-dynamic";

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePageUser("manage_content");
  const { id: idParam } = await params;
  const id = Number(idParam);
  if (!Number.isInteger(id) || id < 1) notFound();

  const db = getDb();
  const found = await getPostForEdit(db, id);
  if (!found) notFound();
  const categories = await getCategories(db);
  const p = found.post;

  const initial: EditorPost = {
    id: p.id,
    title: p.title,
    slug: p.slug,
    subtitle: p.subtitle ?? "",
    excerpt: p.excerpt,
    contentMd: p.contentMd,
    takeaways: p.takeaways ?? "",
    categoryId: p.categoryId,
    tags: found.tags.join(", "),
    coverUrl: p.coverUrl ?? "",
    coverAlt: p.coverAlt ?? "",
    authorName: p.authorName,
    status: p.status as EditorPost["status"],
    publishedAt: p.publishedAt,
    seoTitle: p.seoTitle ?? "",
    metaDescription: p.metaDescription ?? "",
    canonicalUrl: p.canonicalUrl ?? "",
    ogImageUrl: p.ogImageUrl ?? "",
    hasAffiliate: p.hasAffiliate,
    affiliateDisclosure: p.affiliateDisclosure ?? "",
    featured: p.featured,
    editorPick: p.editorPick,
  };

  return (
    <AdminShell user={user} active="/admin/posts">
      <h1 className="text-2xl font-extrabold">Edit article</h1>
      <PostEditor categories={categories.map((c) => ({ id: c.id, name: c.name }))} defaultAuthor={user.name} initial={initial} />
    </AdminShell>
  );
}
