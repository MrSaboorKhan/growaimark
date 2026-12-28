import { notFound } from "next/navigation";
import { AdminShell } from "../../../../components/admin/AdminShell";
import { AffiliateForm, type ProductFormData } from "../../../../components/admin/AffiliateForm";
import { getDb } from "../../../../lib/db";
import { getProductForEdit } from "../../../../lib/affiliate-db";
import { requirePageUser } from "../../../../lib/admin-page";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePageUser("manage_content");
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  const p = await getProductForEdit(getDb(), id);
  if (!p) notFound();

  const initial: ProductFormData = {
    id: p.id, name: p.name, slug: p.slug, brand: p.brand ?? "", logoUrl: p.logoUrl ?? "", category: p.category,
    shortDescription: p.shortDescription, detailedDescription: p.detailedDescription ?? "", features: p.features ?? "",
    pros: p.pros ?? "", cons: p.cons ?? "", suitableFor: p.suitableFor ?? "", pricingText: p.pricingText ?? "",
    pricingVerifiedOn: p.pricingVerifiedOn ?? "", websiteUrl: p.websiteUrl ?? "", affiliateUrl: p.affiliateUrl ?? "",
    networkName: p.networkName ?? "", commissionNote: p.commissionNote ?? "", disclosure: p.disclosure ?? "",
    status: p.status as ProductFormData["status"], showOnBlog: p.showOnBlog, sortOrder: p.sortOrder,
  };
  return (
    <AdminShell user={user} active="/admin/affiliate">
      <h1 className="text-2xl font-extrabold">Edit product</h1>
      <AffiliateForm initial={initial} />
    </AdminShell>
  );
}
