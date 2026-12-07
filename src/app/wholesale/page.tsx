import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Boxes, Handshake, Truck } from "lucide-react";
import { Container, PageHero } from "@/components/ui";
import { WhatsAppForm } from "@/components/whatsapp-form";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Wholesale Torans, Rangoli & Festive Décor in Surat",
  description: "Wholesale festive decoration items in Surat — torans, woolen rangoli, diyas, string lights, Navratri and Ganpati décor. Bulk rates for shops, resellers, societies and event planners.",
  alternates: { canonical: "/wholesale" },
};

export default async function WholesalePage() {
  const { collections, products } = await getCatalog();
  const bulkItems = products.filter((p) => p.moq && (p.availability === "both" || p.availability === "wholesale")).slice(0, 12);

  return (
    <>
      <PageHero
        eyebrow="Wholesale"
        title="Bulk festive décor for shops, societies & planners"
        subtitle="Stock up before the season. Ask for our current rate list and minimum order quantities on WhatsApp — or visit the store in Nilgiri to see designs in person."
      />
      <Container className="py-12 sm:py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Boxes, title: "Wide range", body: "Torans, rangolis, diyas, lights, shringaar and event décor under one roof." },
            { icon: BadgeCheck, title: "Low minimums", body: "Minimum order quantities are shown on each product — mix designs within a category." },
            { icon: Handshake, title: "Repeat-buyer rates", body: "Better rates for shops and resellers who order every season." },
            { icon: Truck, title: "Pickup or delivery", body: "Collect from the store, or ask about delivery within Surat and outstation dispatch." },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="card p-6">
              <Icon className="h-7 w-7 text-teal-500" />
              <h2 className="mt-3 font-sans text-base font-semibold text-ink">{title}</h2>
              <p className="mt-1 text-sm text-ink-soft">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          <WhatsAppForm
            title="Wholesale enquiry"
            intro="I'd like a wholesale quote."
            source="wholesale"
            submitLabel="Request rate list on WhatsApp"
            fields={[
              { name: "name", label: "Your name", type: "text", required: true, half: true },
              { name: "business", label: "Shop / business name", type: "text", half: true },
              { name: "city", label: "City", type: "text", placeholder: "Surat", half: true },
              { name: "category", label: "Main category", type: "select", options: [...collections.map((c) => c.name), "Mixed"], half: true },
              { name: "items", label: "Items & approx. quantities", type: "textarea", placeholder: "e.g. 50 toran jodis, 100 woolen rangolis, 30 LED strings", required: true },
              { name: "when", label: "Needed by", type: "date", half: true },
            ]}
          />
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-maroon-900">Popular bulk items</h2>
            <ul className="mt-4 divide-y divide-cream-200">
              {bulkItems.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <Link href={`/products/${p.slug}`} className="font-medium text-ink hover:text-maroon-700">
                    {p.name}
                  </Link>
                  <span className="shrink-0 rounded-full bg-gold-50 px-2 py-0.5 text-xs font-semibold text-gold-600">MOQ {p.moq}</span>
                </li>
              ))}
            </ul>
            <Link href="/products?for=wholesale" className="btn btn-outline mt-5 w-full">
              See all wholesale items
            </Link>
          </div>
        </div>
      </Container>
    </>
  );
}
