import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogueBrowser, CatalogueBrowserStatic } from "@/components/catalogue-browser";
import { Container, PageHero } from "@/components/ui";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop Festive Décor — Torans, Rangoli, Diyas & More",
  description: "Browse festive decoration items at Shubh Sajawat, Surat: torans, woolen rangolis, diyas, string lights, Navratri shringaar, Ganpati décor, balloons and gifting envelopes. Retail & wholesale.",
  alternates: { canonical: "/products" },
};

export default async function ProductsPage() {
  const { products, collections } = await getCatalog();
  return (
    <>
      <PageHero eyebrow="Shop" title="All festive décor" subtitle="Search the catalogue, filter retail or wholesale, and send your enquiry on WhatsApp in one tap." />
      <Container className="py-8 sm:py-12">
        <Suspense fallback={<CatalogueBrowserStatic products={products} collections={collections} />}>
          <CatalogueBrowser products={products} collections={collections} />
        </Suspense>
      </Container>
    </>
  );
}
