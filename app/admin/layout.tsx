import type { Metadata } from "next";
import type { ReactNode } from "react";

// The admin area must never appear in search results.
export const metadata: Metadata = {
  title: { absolute: "Admin | GrowAiMark" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-slate-100 text-ink">{children}</div>;
}
