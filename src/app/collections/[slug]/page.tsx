import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CollectionIcon, TONES, WhatsAppIcon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { Breadcrumbs, Container } from "@/components/ui";
import { getCatalog, getCollection } from "@/lib/catalog";
import { waLink } from "@/lib/whatsapp";

export const revalidate = 60;

export async function generateStaticParams() {
  const { collections } = await getCatalog();
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCollection(slug);
  if (!data) return { title: "Collection not found" };
  return {
    title: `${data.collection.name} in Surat`,
    description: `${data.collection.description} Retail and wholesale at Shubh Sajawat, Nilgiri, Surat. Order on WhatsApp.`,
    alternates: { canonical: `/collections/${slug}` },
  };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getCollection(slug);
  if (!data) notFound();
  const { collection, products } = data;
  const { collections, settings } = await getCatalog();
  const siblings = collections.filter((c) => c.group === collection.group && c.slug !== collection.slug);
  const t = TONES[collection.tone];

  return (
    <>
      <section className="relative overflow-hidden text-white" style={{ background: `linear-gradient(135deg, ${t.from}, ${t.to})` }}>
        <div className="absolute inset-0 mandala-dots opacity-25" aria-hidden />
        <CollectionIcon icon={collection.icon} className="absolute -right-6 top-1/2 h-56 w-56 -translate-y-1/2 text-white/10" strokeWidth={1} />
        <Container className="relative py-10 sm:py-14">
          <div className="[&_a]:text-white/80 [&_a:hover]:text-white [&_span]:text-white">
            <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/collections", label: "Collections" }, { label: collection.name }]} />
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-white/80">{collection.tagline}</p>
          <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">{collection.name}</h1>
          <p className="mt-3 max-w-2xl text-white/90">{collection.description}</p>
          <a
            href={waLink(settings.whatsapp, `Namaste Shubh Sajawat! 🙏 Please share photos and prices for your ${collection.name} collection.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn mt-6 bg-white text-maroon-800 hover:bg-cream-50"
          >
            <WhatsAppIcon className="h-4 w-4 text-[#1fa855]" /> Ask for the full {collection.name.toLowerCase()} range
          </a>
        </Container>
      </section>

      <Container className="py-10 sm:py-14">
        {products.length ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} collection={collection} />
            ))}
          </div>
        ) : (
          <div className="card p-10 text-center">
            <p className="text-lg font-semibold text-maroon-900">New stock is on its way</p>
            <p className="mt-2 text-sm text-ink-soft">Message us on WhatsApp and we'll send photos of what's in the shop today.</p>
          </div>
        )}
        <p className="mt-8 text-center text-sm text-ink-soft">
          Showing what's listed online — the store has many more designs. Ask on WhatsApp for photos of the latest stock.
        </p>

        {siblings.length > 0 && (
          <div className="mt-14">
            <h2 className="mb-4 text-2xl font-semibold text-maroon-900">More in this category</h2>
            <div className="flex flex-wrap gap-2.5">
              {siblings.map((c) => (
                <Link key={c.slug} href={`/collections/${c.slug}`} className="flex items-center gap-2 rounded-full border border-cream-200 bg-white px-4 py-2 text-sm font-medium hover:border-gold-300">
                  <CollectionIcon icon={c.icon} className={`h-4 w-4 ${TONES[c.tone].text}`} /> {c.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </Container>
    </>
  );
}
