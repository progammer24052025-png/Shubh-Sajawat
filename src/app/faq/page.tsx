import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { Container, PageHero } from "@/components/ui";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "How to order from Shubh Sajawat, wholesale minimums, event decoration booking, delivery in Surat and store timings.",
  alternates: { canonical: "/faq" },
};

const FAQS: [string, string][] = [
  ["How do I order?", "Tap “Enquire on WhatsApp” on any product, or add several items to your enquiry list and send them together. We reply with photos, prices and availability. You can also walk in to the store."],
  ["Can I pay online on the website?", "Not on the website. We confirm prices and stock on WhatsApp first, then you can pay at the store or as agreed on WhatsApp."],
  ["Do you sell wholesale?", "Yes. Most items are available in bulk for shops, resellers, societies and planners. The minimum order quantity (MOQ) is shown on each product. Ask for our current rate list on the Wholesale page."],
  ["Why do some products say “Price on enquiry”?", "Designs and rates change through the festival season, and many items come in several sizes. We share the current price on WhatsApp so it's always accurate."],
  ["Do you deliver?", "Pickup from the store is always available. Ask us on WhatsApp about delivery in Surat and outstation dispatch for bulk orders."],
  ["How do I book balloon or event decoration?", "Fill in the form on the Event Décor page or WhatsApp us with the occasion, date, venue and budget. We'll suggest a setup and confirm the price. Book early in wedding and festival season."],
  ["What are your store timings?", "Monday to Sunday, 10:00 AM to 9:30 PM, at 148, Santoshi Nagar, opp. Shanti Nagar, Nilgiri, Surat 395012."],
];

export default function FaqPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
        }}
      />
      <PageHero eyebrow="FAQ" title="Questions, answered" />
      <Container className="max-w-3xl py-12">
        <div className="space-y-3">
          {FAQS.map(([q, a]) => (
            <details key={q} className="card group p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink">
                {q}
                <ChevronDown className="h-5 w-5 shrink-0 text-maroon-600 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">{a}</p>
            </details>
          ))}
        </div>
      </Container>
    </>
  );
}
