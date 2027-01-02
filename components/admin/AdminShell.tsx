import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "../Logo";
import { LogoutButton } from "./LogoutButton";
import type { AdminUser } from "../../lib/auth";

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/posts", label: "Articles" },
  { href: "/admin/tools", label: "Tools" },
  { href: "/admin/affiliate", label: "Affiliate" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/messages", label: "Messages" },
];

export function AdminShell({ user, active, children }: { user: AdminUser; active: string; children: ReactNode }) {
  return (
    <div className="md:flex">
      <aside className="bg-navy-950 px-5 py-5 text-slate-300 md:min-h-screen md:w-60 md:shrink-0">
        <Link href="/admin" aria-label="Admin dashboard"><Logo light /></Link>
        <nav aria-label="Admin" className="mt-6 flex gap-2 md:flex-col">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active === n.href ? "page" : undefined}
              className={`rounded-lg px-3 py-2.5 text-sm font-semibold ${active === n.href ? "bg-white/10 text-white" : "hover:text-white"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 border-t border-white/10 pt-4 text-sm md:mt-10">
          <p className="font-semibold text-white">{user.name}</p>
          <p className="break-all text-xs text-slate-400">{user.email}</p>
          <p className="mt-1 text-xs capitalize text-slate-400">{user.role}</p>
          <LogoutButton />
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-5 md:p-8">{children}</main>
    </div>
  );
}
