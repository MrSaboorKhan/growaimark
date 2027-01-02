import Link from "next/link";
import type { ToolMeta } from "../../lib/tools/registry";

export function ToolCard({ tool }: { tool: ToolMeta }) {
  return (
    <li className="flex flex-col rounded-2xl border border-line bg-white p-6">
      <div className="flex items-start justify-between gap-3">
        <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-xl bg-navy-900 text-lg font-extrabold text-aqua">
          {tool.name.slice(0, 1)}
        </span>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">Free</span>
      </div>
      <h3 className="mt-4 text-lg font-bold leading-snug">
        <Link href={`/tools/${tool.slug}`} className="hover:text-electric">{tool.name}</Link>
      </h3>
      <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{tool.description}</p>
      <Link href={`/tools/${tool.slug}`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-electric hover:underline">
        Open Tool<span className="sr-only">: {tool.name}</span> →
      </Link>
    </li>
  );
}
