import type { Metadata } from "next";
import { EnquiryList } from "@/components/enquiry-list";
import { Container, PageHero } from "@/components/ui";

export const metadata: Metadata = {
  title: "Your Enquiry List",
  robots: { index: false },
};

export default function EnquiryPage() {
  return (
    <>
      <PageHero eyebrow="Enquiry list" title="Send everything in one message" subtitle="Add items from the catalogue, set quantities, and we'll reply on WhatsApp with prices and availability. No payment online." />
      <Container className="py-10">
        <EnquiryList />
      </Container>
    </>
  );
}
