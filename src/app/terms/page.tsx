import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui";
import { BRAND } from "@/lib/config";

export const metadata: Metadata = { title: "Terms of Use", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms of use" />
      <Container className="prose-festive max-w-3xl py-12">
        <p>This website is a catalogue for {BRAND.name}, Surat. By using it you agree to the points below.</p>
        <h2>Catalogue & prices</h2>
        <p>Product photos are for reference; colours and designs may vary slightly. Prices shown are starting prices and may change. The final price is the one confirmed by our team on WhatsApp or in the store.</p>
        <h2>Orders</h2>
        <p>An enquiry is not an order. An order is confirmed only after we confirm availability and price with you.</p>
        <h2>Event decoration</h2>
        <p>Event bookings are confirmed on WhatsApp. Terms such as advance payment, set-up time and changes are agreed at the time of booking.</p>
        <h2>Wholesale</h2>
        <p>Minimum order quantities and wholesale rates are shared on request and may vary by season.</p>
      </Container>
    </>
  );
}
