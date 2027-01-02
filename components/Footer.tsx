import Link from "next/link";
import { Logo } from "./Logo";
import { site } from "../lib/site";
import { mainNav } from "../lib/nav";
import { services } from "../lib/services";
import { getDb } from "../lib/db";
import { getEnabledTools } from "../lib/tools/data";
import { tools as allTools } from "../lib/tools/registry";

export async function Footer() {
  let tools = allTools;
  try { tools = await getEnabledTools(getDb()); } catch { /* keep the full list if the database is unavailable */ }
  const socials = Object.entries(site.social).filter(([, url]) => url);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy-950 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1.2fr_1.2fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">{site.description}</p>
          {socials.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-3 text-sm">
              {socials.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="capitalize text-slate-300 hover:text-white">
                    {name === "x" ? "X" : name}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h2 className="text-sm font-bold text-white">Navigation</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-white">{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold text-white">Services</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services#${s.slug}`} className="hover:text-white">{s.title}</Link>
              </li>
            ))}
          </ul>
        </div>

        {tools.length > 0 && (
          <div>
            <h2 className="text-sm font-bold text-white">Free Tools</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {tools.slice(0, 6).map((t) => (
                <li key={t.slug}><Link href={`/tools/${t.slug}`} className="hover:text-white">{t.name}</Link></li>
              ))}
              <li><Link href="/tools" className="font-semibold text-white hover:underline">All free tools</Link></li>
            </ul>
          </div>
        )}

        <div>
          <h2 className="text-sm font-bold text-white">Contact</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {site.contactEmail ? (
              <li><a href={`mailto:${site.contactEmail}`} className="hover:text-white">{site.contactEmail}</a></li>
            ) : null}
            <li><Link href="/contact" className="hover:text-white">Send us a message</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-sm text-slate-500 md:flex-row md:justify-between">
          <p>© {year} {site.name}. All rights reserved.</p>
          <ul className="flex gap-5">
            <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms of Use</Link></li>
            <li><Link href="/affiliate-disclosure" className="hover:text-white">Affiliate Disclosure</Link></li>
            <li><Link href="/editorial-guidelines" className="hover:text-white">Editorial Guidelines</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
