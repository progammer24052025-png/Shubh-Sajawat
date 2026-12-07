import type { Metadata } from "next";
import { CollectionIcon, InstagramIcon, TONES } from "@/components/icons";
import { ProductVisual } from "@/components/product-visual";
import { Container, PageHero } from "@/components/ui";
import { getCatalog } from "@/lib/catalog";
import { BRAND } from "@/lib/config";

export const metadata: Metadata = {
  title: "Gallery — Décor Setups & Festive Displays",
  description: "Photos of festive décor, torans, rangolis, balloon setups and event decoration by Shubh Sajawat, Surat.",
  alternates: { canonical: "/gallery" },
};

export default async function GalleryPage() {
  const { gallery, collections, settings } = await getCatalog();

  return (
    <>
      <PageHero eyebrow="Gallery" title="Setups & displays we love" subtitle="A look at recent festive displays and event décor. For the newest work, follow us on Instagram." />
      <Container className="py-10 sm:py-14">
        {gallery.length ? (
          <div className="columns-2 gap-3 sm:gap-4 md:columns-3 lg:columns-4">
            {gallery.map((g) => (
              <figure key={g.id} className="card mb-3 break-inside-avoid overflow-hidden sm:mb-4">
                <ProductVisual src={g.image} alt={g.caption} className="h-auto" />
                {(g.caption || g.occasion) && (
                  <figcaption className="p-3 text-sm">
                    {g.occasion && <span className="block text-[11px] font-semibold uppercase tracking-wider text-saffron-600">{g.occasion}</span>}
                    <span className="text-ink">{g.caption}</span>
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {collections.slice(0, 8).map((c, i) => (
                <div key={c.slug} className={`card overflow-hidden ${i % 3 === 0 ? "row-span-2" : ""}`}>
                  <div className={i % 3 === 0 ? "aspect-[3/5]" : "aspect-square"}>
                    <ProductVisual alt={c.name} icon={c.icon} tone={c.tone} />
                  </div>
                  <p className="flex items-center gap-2 p-3 text-sm font-medium text-ink">
                    <CollectionIcon icon={c.icon} className={`h-4 w-4 ${TONES[c.tone].text}`} /> {c.name}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-center text-sm text-ink-soft">Photos of our setups are being added. Meanwhile, see recent work on Instagram.</p>
          </>
        )}

        <div className="mt-10 flex justify-center">
          <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            <InstagramIcon className="h-5 w-5" /> More on @{BRAND.instagramHandle}
          </a>
        </div>
      </Container>
    </>
  );
}
