import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Clock, MapPin, Package, Store } from "lucide-react";
import { ProductEnquiry } from "@/components/enquire-actions";
import { JsonLd } from "@/components/json-ld";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { Breadcrumbs, Container } from "@/components/ui";
import { getCatalog, getProduct } from "@/lib/catalog";
import { SITE_URL } from "@/lib/config";
import { AVAILABILITY_LABEL, formatPrice } from "@/lib/utils";

export const revalidate = 60;

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProduct(slug);
  if (!data) return { title: "Product not found" };
  const { product, collection } = data;
  return {
    title: product.name,
    description: `${product.description} ${collection ? `${collection.name} · ` : ""}Shubh Sajawat, Nilgiri, Surat. Enquire on WhatsApp.`,
    alternates: { canonical: `/products/${slug}` },
    openGraph: product.images[0] ? { images: [{ url: product.images[0] }] } : undefined,
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getProduct(slug);
  if (!data) notFound();
  const { product, collection, related } = data;
  const { settings, collections } = await getCatalog();
  const bySlug = new Map(collections.map((c) => [c.slug, c]));
  const price = formatPrice(product.priceFrom);

  const productLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    category: collection?.name,
    url: `${SITE_URL}/products/${product.slug}`,
    brand: { "@type": "Brand", name: "Shubh Sajawat" },
    ...(product.images.length ? { image: product.images.map((i) => (i.startsWith("http") ? i : `${SITE_URL}${i}`)) } : {}),
    ...(product.priceFrom
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: product.priceFrom,
            availability: product.inStock === false ? "https://schema.org/OutOfStock" : "https://schema.org/InStoreOnly",
            seller: { "@id": `${SITE_URL}/#store` },
          },
        }
      : {}),
  };

  return (
    <>
      <JsonLd data={productLd} />
      <Container className="py-6 sm:py-10">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/collections", label: "Collections" },
            ...(collection ? [{ href: `/collections/${collection.slug}`, label: collection.name }] : []),
            { label: product.name },
          ]}
        />
        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-14">
          <ProductGallery images={product.images} name={product.name} icon={collection?.icon} tone={collection?.tone} />

          <div>
            {collection && (
              <Link href={`/collections/${collection.slug}`} className="text-xs font-semibold uppercase tracking-[0.2em] text-saffron-600 hover:text-saffron-500">
                {collection.name}
              </Link>
            )}
            <h1 className="mt-2 text-3xl font-semibold leading-tight text-maroon-900 sm:text-4xl">{product.name}</h1>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-600">{AVAILABILITY_LABEL[product.availability]}</span>
              {product.moq ? <span className="rounded-full bg-gold-50 px-3 py-1 text-xs font-semibold text-gold-600">Wholesale MOQ: {product.moq}</span> : null}
              {product.isNew && <span className="rounded-full bg-saffron-50 px-3 py-1 text-xs font-semibold text-saffron-600">New arrival</span>}
              {product.inStock === false && <span className="rounded-full bg-ink/10 px-3 py-1 text-xs font-semibold text-ink">Currently out of stock</span>}
            </div>

            <p className="mt-5 text-2xl font-semibold text-maroon-800">
              {price ? (
                <>
                  From {price} {product.unit && <span className="text-base font-normal text-ink-soft">{product.unit}</span>}
                </>
              ) : (
                <span className="text-xl">Price on enquiry</span>
              )}
            </p>
            {!price && <p className="mt-1 text-sm text-ink-soft">Designs and rates change through the season — we'll send current photos and prices on WhatsApp.</p>}

            <p className="mt-5 leading-relaxed text-ink-soft">{product.description}</p>

            <div className="mt-7 rounded-2xl border border-gold-100 bg-white p-5">
              <ProductEnquiry product={{ slug: product.slug, name: product.name, availability: product.availability }} moq={product.moq} />
            </div>

            <ul className="mt-6 grid gap-3 text-sm text-ink-soft sm:grid-cols-2">
              <li className="flex items-start gap-2.5"><Store className="mt-0.5 h-4 w-4 shrink-0 text-maroon-600" /> See it in store before you buy</li>
              <li className="flex items-start gap-2.5"><Package className="mt-0.5 h-4 w-4 shrink-0 text-maroon-600" /> {settings.deliveryNote}</li>
              <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-maroon-600" /> {settings.addressLine2}, Surat</li>
              <li className="flex items-start gap-2.5"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-maroon-600" /> {settings.hours}</li>
              <li className="flex items-start gap-2.5"><BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-maroon-600" /> Bulk rates for shops and events</li>
            </ul>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-5 text-2xl font-semibold text-maroon-900">You may also like</h2>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} collection={bySlug.get(p.collection)} />
              ))}
            </div>
          </section>
        )}
      </Container>
    </>
  );
}
