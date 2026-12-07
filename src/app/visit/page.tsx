import type { Metadata } from "next";
import { StoreLocation } from "@/components/store-location";
import { Container, PageHero } from "@/components/ui";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Visit Our Store in Nilgiri, Surat",
  description: "Shubh Sajawat festive decoration shop: 148, Santoshi Nagar, opp. Shanti Nagar, Nilgiri, Surat 395012. Open Monday–Sunday, 10 AM – 9:30 PM. Call or WhatsApp +91 90540 95859.",
  alternates: { canonical: "/visit" },
};

export default async function VisitPage() {
  const { settings } = await getCatalog();
  return (
    <>
      <PageHero eyebrow="Visit the store" title="Find us in Nilgiri, Surat" subtitle={`${settings.addressLine1}, ${settings.addressLine2}, ${settings.city} ${settings.pincode}. Open every day.`} />
      <Container className="py-10 sm:py-14">
        <StoreLocation settings={settings} />
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            ["Walk in any day", "See torans, rangolis and festival items in person and pick what you like."],
            ["Busy before festivals", "The week before Diwali and Navratri gets crowded — come earlier in the day or WhatsApp your list ahead."],
            ["Order ahead", "Send your enquiry list on WhatsApp and we'll keep items ready for pickup."],
          ].map(([t, b]) => (
            <div key={t} className="card p-5">
              <h2 className="font-sans text-base font-semibold text-ink">{t}</h2>
              <p className="mt-1 text-sm text-ink-soft">{b}</p>
            </div>
          ))}
        </div>
      </Container>
    </>
  );
}
