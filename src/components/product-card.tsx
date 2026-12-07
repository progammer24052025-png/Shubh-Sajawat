import Link from "next/link";
import type { Collection, Product } from "@/lib/types";
import { AVAILABILITY_LABEL, formatPrice } from "@/lib/utils";
import { ProductVisual } from "./product-visual";
import { QuickEnquire } from "./enquire-actions";

export function ProductCard({ product, collection }: { product: Product; collection?: Collection | null }) {
  const price = formatPrice(product.priceFrom);
  return (
    <article className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-[0_18px_40px_-22px_rgba(114,22,40,0.45)]">
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden" tabIndex={-1} aria-hidden>
        <div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]">
          <ProductVisual src={product.images[0]} alt={product.name} icon={collection?.icon} tone={collection?.tone} label={false} />
        </div>
        <div className="absolute left-2 top-2 flex flex-wrap gap-1">
          {product.isNew && <span className="rounded-full bg-saffron-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">New</span>}
          {product.inStock === false && <span className="rounded-full bg-ink/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">Out of stock</span>}
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        {collection && <p className="text-[11px] font-semibold uppercase tracking-wider text-saffron-600">{collection.name}</p>}
        <h3 className="mt-1 font-sans text-[0.95rem] font-semibold leading-snug text-ink">
          <Link href={`/products/${product.slug}`} className="hover:text-maroon-700">
            {product.name}
          </Link>
        </h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-600">{AVAILABILITY_LABEL[product.availability]}</span>
          {product.moq ? <span className="rounded-full bg-gold-50 px-2 py-0.5 text-[10px] font-semibold text-gold-600">MOQ {product.moq}</span> : null}
        </div>
        <p className="mt-2 text-sm font-semibold text-maroon-800">
          {price ? (
            <>
              From {price}
              {product.unit && <span className="font-normal text-ink-soft"> {product.unit}</span>}
            </>
          ) : (
            <span className="text-ink-soft">Price on enquiry</span>
          )}
        </p>
        <div className="mt-auto pt-3">
          <QuickEnquire product={{ slug: product.slug, name: product.name, availability: product.availability }} />
        </div>
      </div>
    </article>
  );
}
