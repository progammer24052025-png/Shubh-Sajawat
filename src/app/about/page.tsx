import Image from "next/image";
/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero } from "@/components/ui";
import { BRAND } from "@/lib/config";

export const metadata: Metadata = {
  title: "About Us",
  description: "Shubh Sajawat is a festive décor shop in Nilgiri, Surat offering torans, rangolis, lights, festival items and event decoration — best quality at low price.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About us" title={BRAND.tagline} />
      <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-[1fr_1.4fr] lg:items-center">
        <div className="mx-auto w-full max-w-xs rounded-full bg-gradient-to-br from-gold-100 via-white to-magenta-50 p-8 shadow-[0_30px_80px_-30px_rgba(114,22,40,0.45)]">
          <Image src="/icons/icon-512.png" alt={`${BRAND.name} logo`} width={512} height={512} priority sizes="(min-width: 1024px) 320px, 70vw" className="w-full rounded-full mix-blend-multiply" />
        </div>
        <div className="prose-festive">
          <p>
            <strong className="text-maroon-800">{BRAND.name}</strong> is a seasonal decoration store in Nilgiri, Surat. We bring together everything a home, shop or
            function needs to look festive — door and mandir torans, woolen rangolis, diyas and string lights, Navratri shringaar, Ganpati décor, wedding
            and engagement items, and gifting envelopes.
          </p>
          <h2>What we believe</h2>
          <p>
            Celebrations should look beautiful without stretching the budget. Our promise is simple: <em>{BRAND.promise.toLowerCase()}</em> — a premium
            look for festivals and events at prices that work for families, shops and societies.
          </p>
          <h2>How we work</h2>
          <ul>
            <li>Walk-in retail for single pieces and small quantities</li>
            <li>Wholesale for shops, resellers, societies and event planners</li>
            <li>Budget-friendly balloon and event decoration, set up at your venue</li>
            <li>Quick orders and photos on WhatsApp</li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/collections" className="btn btn-primary">Browse collections</Link>
            <Link href="/visit" className="btn btn-outline">Visit the store</Link>
          </div>
        </div>
      </Container>
    </>
  );
}
