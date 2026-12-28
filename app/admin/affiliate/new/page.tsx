import { AdminShell } from "../../../../components/admin/AdminShell";
import { AffiliateForm } from "../../../../components/admin/AffiliateForm";
import { requirePageUser } from "../../../../lib/admin-page";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const user = await requirePageUser("manage_content");
  return (
    <AdminShell user={user} active="/admin/affiliate">
      <h1 className="text-2xl font-extrabold">Add product</h1>
      <AffiliateForm initial={null} />
    </AdminShell>
  );
}
