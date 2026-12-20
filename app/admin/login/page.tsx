import { redirect } from "next/navigation";
import { LoginForm } from "../../../components/admin/LoginForm";
import { Logo } from "../../../components/Logo";
import { getOptionalUser } from "../../../lib/admin-page";

export default async function AdminLoginPage() {
  if (await getOptionalUser()) redirect("/admin");
  return (
    <div className="grid min-h-screen place-items-center px-5 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm ring-1 ring-line">
        <div className="rounded-xl bg-navy-950 px-4 py-3"><Logo light /></div>
        <h1 className="mt-6 text-2xl font-extrabold">Admin sign in</h1>
        <p className="mt-1 text-muted">Authorised team members only.</p>
        <div className="mt-6"><LoginForm /></div>
      </div>
    </div>
  );
}
