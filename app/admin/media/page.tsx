import { AdminShell } from "../../../components/admin/AdminShell";
import { MediaManager } from "../../../components/admin/MediaManager";
import { requirePageUser } from "../../../lib/admin-page";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const user = await requirePageUser("manage_content");
  return (
    <AdminShell user={user} active="/admin/media">
      <h1 className="text-2xl font-extrabold">Media library</h1>
      <p className="mt-1 mb-6 text-muted">Upload images here, then pick them in the article editor.</p>
      <MediaManager />
    </AdminShell>
  );
}
