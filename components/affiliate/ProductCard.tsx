import { formatVerified, lines, type ProductView } from "../../lib/affiliate";

export function visitHref(slug: string, from?: string | null) {
  return `/go/${slug}${from ? `?from=${encodeURIComponent(from)}` : ""}`;
}

export function ProductLogo({ product, size = 56 }: { product: Pick<ProductView, "name" | "logoUrl">; size?: number }) {
  if (product.logoUrl) {
    return <img src={product.logoUrl} alt={`${product.name} logo`} width={size} height={size} loading="lazy" decoding="async" className="shrink-0 rounded-xl bg-white object-contain ring-1 ring-line" style={{ width: size, height: size }} />;
  }
  return (
    <span aria-hidden="true" className="grid shrink-0 place-items-center rounded-xl bg-navy-900 font-extrabold text-white" style={{ width: size, height: size }}>
      {product.name.slice(0, 1).toUpperCase()}
    </span>
  );
}

export function VisitButton({ product, from, className = "" }: { product: Pick<ProductView, "slug" | "name">; from?: string | null; className?: string }) {
  return (
    <a
      href={visitHref(product.slug, from)}
      target="_blank"
      rel="sponsored nofollow noopener"
      className={`inline-flex items-center justify-center rounded-xl bg-electric px-5 py-2.5 text-[15px] font-bold text-white no-underline hover:bg-blue-600 ${className}`}
    >
      Visit Website<span className="sr-only"> for {product.name} (opens in a new tab, sponsored link)</span>
    </a>
  );
}

/** Pricing is only shown when it has a "verified on" date, so old or guessed prices never appear. */
export function VerifiedPricing({ product }: { product: Pick<ProductView, "pricingText" | "pricingVerifiedOn"> }) {
  const date = formatVerified(product.pricingVerifiedOn);
  if (!product.pricingText || !date) return null;
  return (
    <p className="text-sm text-slate-700">
      <span className="font-semibold">Pricing:</span> {product.pricingText} <span className="text-muted">(checked {date})</span>
    </p>
  );
}

export function ProductCard({ product, from }: { product: ProductView; from?: string | null }) {
  const benefits = lines(product.features, 4);
  return (
    <aside aria-label={`Recommended tool: ${product.name}`} className="not-prose rounded-2xl border border-line bg-white p-5 text-base leading-normal shadow-sm">
      <div className="flex items-start gap-4">
        <ProductLogo product={product} />
        <div className="min-w-0">
          <p className="text-lg font-extrabold leading-snug text-ink">{product.name}</p>
          <p className="text-sm text-muted">{[product.brand, product.category].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      <p className="mt-3 text-slate-700">{product.shortDescription}</p>
      {benefits.length > 0 && (
        <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px] text-slate-700">
          {benefits.map((b) => <li key={b}>{b}</li>)}
        </ul>
      )}
      <div className="mt-3"><VerifiedPricing product={product} /></div>
      {product.detailedDescription && (
        <details className="mt-3 text-[15px] text-slate-700">
          <summary className="cursor-pointer font-semibold text-electric">More about {product.name}</summary>
          <p className="mt-2 whitespace-pre-line">{product.detailedDescription}</p>
        </details>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <VisitButton product={product} from={from} />
        {product.disclosure && <p className="text-xs text-muted">{product.disclosure}</p>}
      </div>
    </aside>
  );
}
