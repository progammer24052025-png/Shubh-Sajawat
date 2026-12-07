/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CollectionIcon, TONES } from "@/components/icons";
import { Container, PageHero } from "@/components/ui";
import { getCatalog } from "@/lib/catalog";
import { GROUPS } from "@/lib/config";

export const metadata: Metadata = {
  title: "Collections — Festival, Wedding & Home Décor",
  description: "Browse Shubh Sajawat collections: Diwali, Dhanteras, Navratri, Ganpati, wedding, engagement, baby shower, balloon décor, torans, woolen rangoli, aasans, lights and gifting. Nilgiri, Surat.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage() {
  const { collections, products } = await getCatalog();
  const counts = new Map<string, number>();
  products.forEach((p) => counts.set(p.collection, (counts.get(p.collection) ?? 0) + 1));

  return (
    <>
      <PageHero eyebrow="Collections" title="Find décor by festival or occasion" subtitle="Every collection is available for single retail purchase, and most items can be ordered in bulk for shops and events." />
      <Container className="space-y-14 py-12 sm:py-16">
        {GROUPS.map((g) => {
          const list = collections.filter((c) => c.group === g.id);
          if (!list.length) return null;
          return (
            <section key={g.id} id={g.id} className="scroll-mt-28">
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold text-maroon-900 sm:text-3xl">{g.name}</h2>
                  <p className="mt-1 text-sm text-ink-soft">{g.blurb}</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((c) => {
                  const t = TONES[c.tone];
                  return (
                    <Link key={c.slug} href={`/collections/${c.slug}`} className="card group flex overflow-hidden transition-shadow hover:shadow-[0_18px_40px_-22px_rgba(114,22,40,0.45)]">
                      <div className="relative w-28 shrink-0 overflow-hidden sm:w-32" style={{ background: `linear-gradient(140deg, ${t.from}, ${t.to})` }}>
                        {c.image ? (
                          <img src={c.image} alt="" className="h-full w-full object-cover" loading="lazy" />
                        ) : (
                          <>
                            <div className="absolute inset-0 mandala-dots opacity-40" />
                            <CollectionIcon icon={c.icon} className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 text-white" strokeWidth={1.5} />
                          </>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-4">
                        <p className={`text-[11px] font-semibold uppercase tracking-wider ${t.text}`}>{c.tagline}</p>
                        <h3 className="mt-1 font-sans text-lg font-semibold text-ink group-hover:text-maroon-700">{c.name}</h3>
                        <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{c.description}</p>
                        <p className="mt-auto flex items-center gap-1 pt-3 text-xs font-semibold text-maroon-700">
                          {counts.get(c.slug) ?? 0} items <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </Container>
    </>
  );
}
