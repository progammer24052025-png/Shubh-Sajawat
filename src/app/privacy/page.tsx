import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal-page";
import { getCatalog } from "@/lib/catalog";
import { BRAND } from "@/lib/config";
import { POLICY } from "@/lib/policies";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${BRAND.name}, Surat collects, uses and protects your information when you browse the catalogue or enquire on WhatsApp.`,
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const { settings } = await getCatalog();
  const address = `${settings.addressLine1}, ${settings.addressLine2}, ${settings.city} ${settings.pincode}`;

  const sections: LegalSection[] = [
    {
      id: "who-we-are",
      title: "Who we are",
      body: (
        <p>
          This website is run by <strong>{BRAND.name}</strong>, a festive décor shop at {address}. You can reach us on WhatsApp or by phone at{" "}
          <strong>{settings.phone}</strong>. We are responsible for the information described on this page.
        </p>
      ),
    },
    {
      id: "what-we-collect",
      title: "What we collect",
      body: (
        <ul>
          <li><strong>Enquiry details.</strong> When you press an enquiry button, we save the products, quantities and any note you type (for example your name, function date or venue) so our team can follow up.</li>
          <li><strong>Your enquiry list.</strong> Items you add to the list are stored only in your own browser until you send them. We cannot see them before that.</li>
          <li><strong>WhatsApp messages.</strong> Your conversation with us happens in WhatsApp, which shares your name and number with us as part of the chat.</li>
          <li><strong>Visit statistics.</strong> Anonymous counts of page visits and page speed, collected by our hosting provider without cookies and without identifying you.</li>
          <li><strong>Staff accounts.</strong> Our staff sign in with an email and password to update the catalogue. Customers never need an account.</li>
        </ul>
      ),
    },
    {
      id: "how-we-use",
      title: "How we use it",
      body: (
        <ul>
          <li>To reply to your enquiry, prepare your order or plan your event decoration.</li>
          <li>To understand which products customers look for, so we stock the right items.</li>
          <li>To keep the website working, fast and secure.</li>
        </ul>
      ),
    },
    {
      id: "sharing",
      title: "Sharing",
      body: <p>We <strong>never sell or rent</strong> your information. We share it only with the services listed below that run this website, or if the law requires us to.</p>,
    },
    {
      id: "services",
      title: "Services we use",
      body: (
        <ul>
          <li><strong>WhatsApp (Meta)</strong> — for messages you send us.</li>
          <li><strong>Google Firebase</strong> — stores the catalogue, enquiry records and staff sign-in.</li>
          <li><strong>Vercel</strong> — hosts the website and provides anonymous visit statistics.</li>
          <li><strong>Google Maps</strong> — shows our shop location on the Visit page.</li>
        </ul>
      ),
    },
    {
      id: "cookies",
      title: "Cookies & storage",
      body: (
        <p>
          We do not use advertising or tracking cookies. The site uses your browser&apos;s local storage only to remember your enquiry list. Staff sign-in uses a
          secure session on the admin pages only.
        </p>
      ),
    },
    {
      id: "retention",
      title: "How long we keep it",
      body: <p>Enquiry records are kept for up to {POLICY.enquiryRetentionMonths} months to help with repeat orders and seasonal planning, then deleted. You can ask us to delete yours sooner at any time.</p>,
    },
    {
      id: "your-rights",
      title: "Your rights",
      body: (
        <p>
          Under India&apos;s Digital Personal Data Protection Act, 2023, you can ask us to see, correct or delete the information we hold about you, or withdraw your
          consent. Message us on WhatsApp at <strong>{settings.phone}</strong> and we will respond within 7 days.
        </p>
      ),
    },
    {
      id: "security",
      title: "Security",
      body: <p>The website uses HTTPS encryption, and only signed-in shop staff can view enquiry records. No method of storage is perfect, but we take reasonable care to protect your information.</p>,
    },
    {
      id: "children",
      title: "Children",
      body: <p>This website is meant for adults placing décor enquiries. We do not knowingly collect information from children under 18.</p>,
    },
    {
      id: "changes",
      title: "Changes to this policy",
      body: <p>If we change this policy, we will update this page and the &ldquo;Last updated&rdquo; date above.</p>,
    },
  ];

  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      updated={POLICY.updated}
      whatsapp={settings.whatsapp}
      related={{ href: "/terms", label: "Terms of Use" }}
      intro={
        <p>
          Your trust matters to us. This policy explains, in plain words, what information {BRAND.name} collects through this website, why, and the choices you
          have.
        </p>
      }
      sections={sections}
    />
  );
}
