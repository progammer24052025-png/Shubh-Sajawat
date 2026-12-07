/* eslint-disable @next/next/no-img-element */
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Clock, IndianRupee, MapPin, PartyPopper, Store, Truck } from "lucide-react";
import { CollectionIcon, InstagramIcon, TONES, WhatsAppIcon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { StoreLocation } from "@/components/store-location";
import { Container, SectionHeading } from "@/components/ui";
import { getCatalog } from "@/lib/catalog";
import { BRAND, GROUPS } from "@/lib/config";
import { waLink } from "@/lib/whatsapp";

const QUICK = ["diwali", "navratri", "ganpati", "wedding", "balloon-decoration", "torans", "woolen-rangoli", "lights-diyas"];
const SHORT: Record<string, string> = {
  diwali: "Diwali",
  navratri: "Navratri",
  ganpati: "Ganpati",
  wedding: "Wedding",
  "balloon-decoration": "Balloons",
  torans: "Torans",
  "woolen-rangoli": "Rangoli",
  "lights-diyas": "Lights & Diyas",
};
const shortName = (c: { slug: string; name: string }) => SHORT[c.slug] ?? c.name.split(" ")[0];

export default async function HomePage() {
  const { collections, products, settings } = await getCatalog();
  const bySlug = new Map(collections.map((c) => [c.slug, c]));
  const featured = products.filter((p) => p.featured).slice(0, 8);
  const showcase = featured.length >= 4 ? featured : products.slice(0, 8);
  const quick = QUICK.map((s) => bySlug.get(s)).filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="festive-bg relative overflow-hidden">
        <div className="absolute inset-0 mandala-dots opacity-50" aria-hidden />
        <Container className="relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div className="animate-rise">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold-300/60 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-saffron-600">
              <span className="h-1.5 w-1.5 animate-flicker rounded-full bg-saffron-500" /> {settings.heroEyebrow}
            </p>
            <h1 className="mt-5 text-[2.6rem] font-semibold leading-[1.05] text-maroon-900 sm:text-6xl">
              {settings.heroTitle.split(" ").slice(0, -1).join(" ")}{" "}
              <span className="font-[family-name:var(--font-script)] text-[1.15em] text-magenta-600">{settings.heroTitle.split(" ").slice(-1)}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">{settings.heroSubtitle}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/collections" className="btn btn-primary py-3.5 text-base">
                Browse collections <ArrowRight className="h-4 w-4" />
              </Link>
              <a href={waLink(settings.whatsapp, "Namaste Shubh Sajawat! 🙏 I'd like to know about your festive décor.")} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp py-3.5 text-base">
                <WhatsAppIcon className="h-5 w-5" /> Order on WhatsApp
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-soft">
              <li className="flex items-center gap-1.5"><BadgeCheck className="h-4 w-4 text-teal-500" /> Retail & wholesale</li>
              <li className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-saffron-500" /> Open daily till 9:30 PM</li>
              <li className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-magenta-500" /> Nilgiri, Surat</li>
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            {settings.heroImage ? (
              <div className="overflow-hidden rounded-[2rem] border-4 border-white shadow-2xl">
                <img src={settings.heroImage} alt="Festive décor by Shubh Sajawat" className="aspect-[4/5] w-full object-cover" />
              </div>
            ) : (
              <div className="relative aspect-square">
                <div className="absolute inset-[8%] rounded-full bg-gradient-to-br from-gold-100 via-white to-magenta-50 shadow-[0_30px_80px_-30px_rgba(114,22,40,0.45)]" />
                <div className="absolute inset-[8%] rounded-full border-2 border-dashed border-gold-300/70" />
                <Image src="/icons/icon-512.png" alt={`${BRAND.name} logo`} width={512} height={512} priority sizes="(min-width: 1024px) 220px, 42vw" className="absolute left-1/2 top-1/2 w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-multiply" />
                {quick.slice(0, 6).map((c, i) => {
                  const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
                  const t = TONES[c.tone];
                  return (
                    <Link
                      key={c.slug}
                      href={`/collections/${c.slug}`}
                      className="absolute flex w-[22%] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 animate-float"
                      style={{ left: `${50 + Math.cos(angle) * 42}%`, top: `${50 + Math.sin(angle) * 42}%`, animationDelay: `${i * 0.6}s` }}
                    >
                      <span className="flex aspect-square w-full items-center justify-center rounded-2xl text-white shadow-lg ring-4 ring-white" style={{ background: `linear-gradient(140deg, ${t.from}, ${t.to})` }}>
                        <CollectionIcon icon={c.icon} className="h-1/2 w-1/2" strokeWidth={1.6} />
                      </span>
                      <span className="whitespace-nowrap rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-maroon-800 shadow-sm sm:text-xs">{shortName(c)}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </Container>
      </section>

      {/* ── Quick categories ─────────────────────────────── */}
      <section className="border-y border-gold-100 bg-white">
        <Container className="py-6">
          <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0 lg:grid-cols-8">
            {quick.map((c) => {
              const t = TONES[c.tone];
              return (
                <li key={c.slug} className="shrink-0">
                  <Link href={`/collections/${c.slug}`} className="group flex w-20 flex-col items-center gap-2 text-center sm:w-auto">
                    <span className={`flex h-16 w-16 items-center justify-center rounded-full ${t.soft} ${t.text} ring-4 ${t.ring} transition-transform group-hover:-translate-y-1`}>
                      <CollectionIcon icon={c.icon} className="h-7 w-7" strokeWidth={1.7} />
                    </span>
                    <span className="text-xs font-semibold leading-tight text-ink group-hover:text-maroon-700">{shortName(c)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      {/* ── Shop by occasion ─────────────────────────────── */}
      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Shop by occasion" title="Décor for every celebration" subtitle="From Diwali torans to baby-shower balloon setups — pick an occasion and we'll help you dress it up." />
          <div className="grid gap-5 md:grid-cols-2">
            {GROUPS.map((g) => {
              const list = collections.filter((c) => c.group === g.id);
              const lead = list[0];
              const t = lead ? TONES[lead.tone] : TONES.saffron;
              return (
                <div key={g.id} className="card relative overflow-hidden p-6">
                  <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-15" style={{ background: `linear-gradient(140deg, ${t.from}, ${t.to})` }} aria-hidden />
                  <h3 className="text-2xl font-semibold text-maroon-900">{g.name}</h3>
                  <p className="mt-1 text-sm text-ink-soft">{g.blurb}</p>
                  <ul className="mt-5 grid grid-cols-2 gap-2.5">
                    {list.map((c) => {
                      const ct = TONES[c.tone];
                      return (
                        <li key={c.slug}>
                          <Link href={`/collections/${c.slug}`} className="flex items-center gap-2.5 rounded-xl border border-cream-200 bg-cream-50 p-2.5 text-sm font-medium text-ink transition-colors hover:border-gold-300 hover:bg-white">
                            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${ct.soft} ${ct.text}`}>
                              <CollectionIcon icon={c.icon} className="h-4.5 w-4.5" />
                            </span>
                            <span className="leading-tight">{c.name}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* ── Featured products ────────────────────────────── */}
      <section className="bg-white py-16 sm:py-20">
        <Container>
          <SectionHeading align="left" eyebrow="Customer favourites" title="Best sellers this season" action={{ href: "/products", label: "View all products" }} />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {showcase.map((p) => (
              <ProductCard key={p.id} product={p} collection={bySlug.get(p.collection)} />
            ))}
          </div>
        </Container>
      </section>

      {/* ── Why us ───────────────────────────────────────── */}
      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Why Shubh Sajawat" title={BRAND.promise} subtitle="A premium festive look for homes, shops and events — at budgets that make sense." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: IndianRupee, title: "Budget-friendly", body: "Premium-looking décor at prices that suit families, shops and societies.", tone: "saffron" as const },
              { icon: Store, title: "Retail & wholesale", body: "Buy a single toran or stock up for your shop — bulk rates on request.", tone: "maroon" as const },
              { icon: PartyPopper, title: "Event décor done for you", body: "Balloon and event setups for birthdays, baby showers and engagements.", tone: "magenta" as const },
              { icon: Truck, title: "Order on WhatsApp", body: "Send us a message, get photos and prices, and pick up or get it delivered.", tone: "teal" as const },
            ].map(({ icon: Icon, title, body, tone }) => (
              <div key={title} className="card p-6">
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${TONES[tone].soft} ${TONES[tone].text}`}>
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-sans text-base font-semibold text-ink">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── Event + wholesale bands ──────────────────────── */}
      <section className="pb-16 sm:pb-20">
        <Container className="grid gap-5 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-magenta-500 via-magenta-600 to-maroon-700 p-8 text-white sm:p-10">
            <div className="absolute inset-0 mandala-dots opacity-20" aria-hidden />
            <PartyPopper className="absolute -right-4 -top-4 h-40 w-40 rotate-12 text-white/10" aria-hidden />
            <p className="relative text-xs font-semibold uppercase tracking-[0.22em] text-gold-100">Event & balloon décor</p>
            <h2 className="relative mt-2 text-3xl font-semibold sm:text-4xl">We'll decorate it for you</h2>
            <p className="relative mt-3 max-w-md text-white/85">Birthdays, baby showers, godh bharai, engagements and small functions — tell us the date, venue and budget.</p>
            <Link href="/event-decoration" className="btn btn-gold relative mt-6">
              See event packages <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-teal-500 via-teal-600 to-[#0b4f4a] p-8 text-white sm:p-10">
            <div className="absolute inset-0 mandala-dots opacity-20" aria-hidden />
            <Store className="absolute -right-4 -top-4 h-40 w-40 -rotate-6 text-white/10" aria-hidden />
            <p className="relative text-xs font-semibold uppercase tracking-[0.22em] text-gold-100">For shops & resellers</p>
            <h2 className="relative mt-2 text-3xl font-semibold sm:text-4xl">Wholesale orders welcome</h2>
            <p className="relative mt-3 max-w-md text-white/85">Torans, rangolis, diyas, lights and festival items in bulk — ask for our wholesale rate list.</p>
            <Link href="/wholesale" className="btn relative mt-6 bg-white text-teal-600 hover:bg-cream-50">
              Wholesale enquiry <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Container>
      </section>

      {/* ── Location ─────────────────────────────────────── */}
      <section className="pb-16 sm:pb-20">
        <Container>
          <StoreLocation settings={settings} />
        </Container>
      </section>

      {/* ── Instagram ────────────────────────────────────── */}
      <section>
        <Container>
          <div className="flex flex-col items-center gap-5 rounded-[1.75rem] border border-gold-100 bg-white px-6 py-10 text-center sm:flex-row sm:justify-between sm:px-10 sm:text-left">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-saffron-400 via-magenta-500 to-[#7b3fe4] text-white">
                <InstagramIcon className="h-7 w-7" />
              </span>
              <div>
                <h2 className="text-2xl font-semibold text-maroon-900">New arrivals every week</h2>
                <p className="text-sm text-ink-soft">See the latest torans, setups and reels on Instagram — @{BRAND.instagramHandle}</p>
              </div>
            </div>
            <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              Follow on Instagram
            </a>
          </div>
        </Container>
      </section>
    </>
  );
}
