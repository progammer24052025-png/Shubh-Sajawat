import type { Metadata } from "next";
import { Container, PageHero } from "@/components/ui";
import { BRAND } from "@/lib/config";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy policy" />
      <Container className="prose-festive max-w-3xl py-12">
        <p>This page explains what information {BRAND.name} collects through this website and how it is used.</p>
        <h2>What we collect</h2>
        <ul>
          <li>When you send an enquiry, the items, quantities and any details you type (such as your name, function date or venue) are saved so our team can follow up.</li>
          <li>Your enquiry list is stored only in your own browser until you send it.</li>
          <li>Messages you send us on WhatsApp are handled by WhatsApp under its own privacy policy.</li>
        </ul>
        <h2>How we use it</h2>
        <p>Only to answer your enquiry, prepare your order or event booking, and understand which products customers are interested in. We do not sell or share your information.</p>
        <h2>Third-party services</h2>
        <p>The site uses Google Maps for the store map and Google Firebase to store the catalogue and enquiries.</p>
        <h2>Contact</h2>
        <p>To ask about or remove your information, message us on WhatsApp at +91 90540 95859.</p>
      </Container>
    </>
  );
}
