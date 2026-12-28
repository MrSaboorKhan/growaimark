import { lines, type ProductView } from "../../lib/affiliate";
import { ProductLogo, VerifiedPricing, VisitButton } from "./ProductCard";

const list = (text: string | null, max = 4) => {
  const items = lines(text, max);
  return items.length ? <ul className="list-disc space-y-1 pl-4">{items.map((i) => <li key={i}>{i}</li>)}</ul> : <span className="text-muted">Not listed</span>;
};

export function CompareTable({ products, from }: { products: ProductView[]; from?: string | null }) {
  if (products.length < 2) return null;
  return (
    <section aria-label="Product comparison" className="not-prose text-base leading-normal">
      {/* Desktop: a table. */}
      <div className="hidden overflow-x-auto rounded-2xl border border-line bg-white md:block">
        <table className="w-full min-w-[44rem] border-collapse text-left text-[15px]">
          <caption className="sr-only">Comparison of {products.map((p) => p.name).join(", ")}</caption>
          <thead>
            <tr className="bg-surface">
              <th scope="col" className="p-3 font-bold">Product</th>
              <th scope="col" className="p-3 font-bold">Main features</th>
              <th scope="col" className="p-3 font-bold">Best for</th>
              <th scope="col" className="p-3 font-bold">Pricing</th>
              <th scope="col" className="p-3 font-bold">Advantages</th>
              <th scope="col" className="p-3 font-bold">Limitations</th>
              <th scope="col" className="p-3"><span className="sr-only">Link</span></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.slug} className="border-t border-line align-top">
                <th scope="row" className="p-3">
                  <div className="flex items-center gap-3"><ProductLogo product={p} size={40} /><span className="font-extrabold">{p.name}</span></div>
                </th>
                <td className="p-3">{list(p.features)}</td>
                <td className="p-3">{p.suitableFor || <span className="text-muted">Not listed</span>}</td>
                <td className="p-3"><VerifiedPricing product={p} />{!p.pricingText || !p.pricingVerifiedOn ? <span className="text-muted">Check the website</span> : null}</td>
                <td className="p-3">{list(p.pros)}</td>
                <td className="p-3">{list(p.cons)}</td>
                <td className="p-3"><VisitButton product={p} from={from} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: one card per product, with every detail labelled. */}
      <div className="space-y-4 md:hidden">
        {products.map((p) => (
          <article key={p.slug} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex items-center gap-3"><ProductLogo product={p} size={44} /><p className="text-lg font-extrabold">{p.name}</p></div>
            <dl className="mt-3 space-y-3 text-[15px]">
              <div><dt className="font-bold">Main features</dt><dd className="mt-1">{list(p.features)}</dd></div>
              <div><dt className="font-bold">Best for</dt><dd className="mt-1">{p.suitableFor || <span className="text-muted">Not listed</span>}</dd></div>
              <div><dt className="font-bold">Pricing</dt><dd className="mt-1"><VerifiedPricing product={p} />{!p.pricingText || !p.pricingVerifiedOn ? <span className="text-muted">Check the website</span> : null}</dd></div>
              <div><dt className="font-bold">Advantages</dt><dd className="mt-1">{list(p.pros)}</dd></div>
              <div><dt className="font-bold">Limitations</dt><dd className="mt-1">{list(p.cons)}</dd></div>
            </dl>
            <div className="mt-4"><VisitButton product={p} from={from} className="w-full" /></div>
          </article>
        ))}
      </div>
    </section>
  );
}
