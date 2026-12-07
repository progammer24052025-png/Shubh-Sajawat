import type { Metadata } from "next";
import Link from "next/link";
import { Check, PartyPopper } from "lucide-react";
import { CollectionIcon, TONES } from "@/components/icons";
import { Container, PageHero, SectionHeading } from "@/components/ui";
import { WhatsAppForm } from "@/components/whatsapp-form";
import { getCatalog } from "@/lib/catalog";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Balloon & Event Decoration in Surat",
  description: "Budget-friendly balloon and event decoration in Surat for birthdays, baby showers, godh bharai, engagements and small functions. Book Shubh Sajawat on WhatsApp.",
  alternates: { canonical: "/event-decoration" },
};

const TIER_STYLE = {
  Essential: "from-teal-400 to-teal-600",
  Classic: "from-magenta-400 to-magenta-600",
  Grand: "from-gold-400 to-maroon-600",
} as const;

export default async function EventDecorationPage() {
  const { packages, collections } = await getCatalog();
  const eventCollections = collections.filter((c) => c.group === "events");

  return (
    <>
      <PageHero
        eyebrow="Event & balloon décor"
        title="Premium look for your function, at a budget that works"
        subtitle="Tell us the occasion, date, venue and budget — we'll suggest a setup, share photos of past work and confirm the price on WhatsApp."
      >
        <div className="mt-6 flex flex-wrap gap-2">
          {eventCollections.map((c) => (
            <Link key={c.slug} href={`/collections/${c.slug}`} className="flex items-center gap-2 rounded-full border border-gold-100 bg-white/80 px-3.5 py-1.5 text-sm font-medium text-ink hover:border-gold-300">
              <CollectionIcon icon={c.icon} className={`h-4 w-4 ${TONES[c.tone].text}`} /> {c.name}
            </Link>
          ))}
        </div>
      </PageHero>

      <section className="py-14 sm:py-18">
        <Container>
          <SectionHeading eyebrow="Packages" title="Pick a starting point" subtitle="Every setup is customised — colours, theme, names and size. Prices depend on venue and inclusions, so we quote on WhatsApp." />
          <div className="grid gap-5 md:grid-cols-3">
            {packages.map((pkg) => {
              const price = formatPrice(pkg.priceFrom);
              return (
                <div key={pkg.id} className="card flex flex-col overflow-hidden">
                  <div className={`bg-gradient-to-br ${TIER_STYLE[pkg.tier] ?? TIER_STYLE.Classic} p-6 text-white`}>
                    <PartyPopper className="h-7 w-7 opacity-90" />
                    <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-white/80">{pkg.tier}</p>
                    <h3 className="mt-1 text-2xl font-semibold">{pkg.name}</h3>
                    <p className="mt-2 text-lg font-semibold">{price ? `From ${price}` : "Price on enquiry"}</p>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <ul className="space-y-2.5 text-sm text-ink-soft">
                      {pkg.includes.map((i) => (
                        <li key={i} className="flex gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-500" /> {i}
                        </li>
                      ))}
                    </ul>
                    {pkg.note && <p className="mt-4 text-xs text-ink-soft">{pkg.note}</p>}
                    <div className="mt-auto pt-5">
                      <a href="#book" className="btn btn-outline w-full">
                        Book this setup
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <section id="book" className="scroll-mt-28 pb-6">
        <Container className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-saffron-600">How booking works</p>
            <h2 className="mt-2 text-3xl font-semibold text-maroon-900">Three quick steps</h2>
            <ol className="mt-6 space-y-5">
              {[
                ["Share the details", "Occasion, date, venue and rough budget — use the form or just WhatsApp us."],
                ["Get a design & quote", "We send ideas, photos of past setups and a clear price."],
                ["We set it up", "Our team decorates at your venue before the function starts."],
              ].map(([t, b], i) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-maroon-700 font-semibold text-white">{i + 1}</span>
                  <div>
                    <p className="font-semibold text-ink">{t}</p>
                    <p className="text-sm text-ink-soft">{b}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-6 rounded-xl bg-gold-50 p-4 text-sm text-ink-soft">Booking early is best during wedding and festival season — dates fill up fast.</p>
          </div>
          <WhatsAppForm
            title="Event décor enquiry"
            intro="I'd like to book event decoration."
            source="event"
            fields={[
              { name: "name", label: "Your name", type: "text", required: true, half: true },
              { name: "occasion", label: "Occasion", type: "select", options: ["Birthday", "Baby shower / Godh bharai", "Engagement", "Wedding / Haldi / Mehendi", "Anniversary", "Other"], required: true, half: true },
              { name: "date", label: "Function date", type: "date", half: true },
              { name: "package", label: "Package", type: "select", options: [...packages.map((p) => p.name), "Not sure yet"], half: true },
              { name: "venue", label: "Venue / area in Surat", type: "text", placeholder: "e.g. home in Adajan, society hall in Nilgiri", half: true },
              { name: "budget", label: "Approx. budget (₹)", type: "text", placeholder: "e.g. 5,000 – 8,000", half: true },
              { name: "details", label: "Theme, colours or anything else", type: "textarea" },
            ]}
          />
        </Container>
      </section>
    </>
  );
}
