import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal-page";
import { getCatalog } from "@/lib/catalog";
import { BRAND } from "@/lib/config";
import { POLICY } from "@/lib/policies";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `Terms for ordering festive décor, wholesale supplies and event & balloon decoration from ${BRAND.name}, Nilgiri, Surat.`,
  alternates: { canonical: "/terms" },
};

export default async function TermsPage() {
  const { settings } = await getCatalog();

  const sections: LegalSection[] = [
    {
      id: "about",
      title: "About this website",
      body: (
        <p>
          This website is an online catalogue for <strong>{BRAND.name}</strong>, {settings.addressLine2}, {settings.city}. You can browse products and send
          enquiries on WhatsApp. There is no online payment on this website.
        </p>
      ),
    },
    {
      id: "enquiries",
      title: "Enquiries & orders",
      body: (
        <ul>
          <li>An enquiry is a request, <strong>not an order</strong>.</li>
          <li>An order is confirmed only when our team confirms availability, price and pickup or delivery with you on WhatsApp, by phone or in the shop.</li>
          <li>Seasonal items sell fast; we may not be able to hold stock until an order is confirmed.</li>
        </ul>
      ),
    },
    {
      id: "prices",
      title: "Prices & product photos",
      body: (
        <ul>
          <li>Prices shown are starting prices and can change with season and stock. The final price is the one we confirm to you.</li>
          <li>Photos are for reference. Handmade and festive items can vary slightly in colour, size and design.</li>
        </ul>
      ),
    },
    {
      id: "wholesale",
      title: "Wholesale orders",
      body: (
        <ul>
          <li>Wholesale rates apply when the minimum order quantity (MOQ) for each item is met. MOQs and rates are shared on request.</li>
          <li>Bulk and custom orders may need an advance payment before we source or prepare them.</li>
        </ul>
      ),
    },
    {
      id: "events",
      title: "Event & balloon decoration",
      body: (
        <ul>
          <li>A booking is confirmed after an advance of <strong>{POLICY.eventAdvancePercent}%</strong> of the agreed quote. The balance is due on the day of the event, before or at set-up.</li>
          <li>Cancel at least <strong>{POLICY.eventFreeCancelDays} days</strong> before the event to get your advance back, minus any material already bought for your booking. Later cancellations are not refundable.</li>
          <li>Please give our team access to the venue at the agreed time, along with power points and permissions where needed.</li>
          <li>Changes to the design or date depend on availability and may change the price.</li>
          <li>Props and stands we bring remain our property; damage beyond normal use may be charged.</li>
        </ul>
      ),
    },
    {
      id: "delivery",
      title: "Pickup & delivery",
      body: (
        <ul>
          <li>Orders can be picked up from our shop during opening hours ({settings.hours}).</li>
          <li>{settings.deliveryNote || "Local delivery in Surat and outstation shipping are arranged on request; charges are shared before dispatch."}</li>
        </ul>
      ),
    },
    {
      id: "returns",
      title: "Returns & exchanges",
      body: (
        <ul>
          <li>Please check your items at pickup or delivery.</li>
          <li>Tell us about a damaged or wrong item within <strong>{POLICY.defectReportHours} hours</strong>, with a photo, and we will replace it or offer a fair solution.</li>
          <li>Custom-made, personalised, used and perishable items (such as fresh flowers and balloons) cannot be returned.</li>
        </ul>
      ),
    },
    {
      id: "content",
      title: "Use of this website",
      body: <p>Photos, text and designs on this website belong to {BRAND.name} or are used with permission. Please don&apos;t copy them for commercial use without asking us.</p>,
    },
    {
      id: "liability",
      title: "Limits of responsibility",
      body: (
        <p>
          We work hard to keep the catalogue accurate, but listings may sometimes be out of date. Our responsibility for any order is limited to the amount you paid
          for it. We are not responsible for delays caused by events outside our control, such as weather, strikes or supplier shortages.
        </p>
      ),
    },
    {
      id: "law",
      title: "Governing law",
      body: <p>These terms are governed by the laws of India. Any dispute will be handled by the courts of Surat, Gujarat.</p>,
    },
    {
      id: "privacy",
      title: "Privacy",
      body: (
        <p>
          How we handle your information is explained in our{" "}
          <Link href="/privacy" className="font-semibold text-maroon-700 underline decoration-gold-300 underline-offset-4">
            Privacy Policy
          </Link>
          .
        </p>
      ),
    },
  ];

  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Use"
      updated={POLICY.updated}
      whatsapp={settings.whatsapp}
      related={{ href: "/privacy", label: "Privacy Policy" }}
      intro={<p>Thank you for choosing {BRAND.name}. By using this website or ordering from us, you agree to these simple terms.</p>}
      sections={sections}
    />
  );
}
