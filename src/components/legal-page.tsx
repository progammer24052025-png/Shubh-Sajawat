import Link from "next/link";
import { ScrollText } from "lucide-react";
import { Lotus, WhatsAppIcon } from "./icons";
import { waLink } from "@/lib/whatsapp";

export type LegalSection = { id: string; title: string; body: React.ReactNode };

/**
 * Royal document layout shared by the Privacy Policy and Terms:
 * maroon banner, gold-framed cream "parchment", numbered sections and a contents list.
 */
export function LegalPage({
  eyebrow,
  title,
  intro,
  updated,
  sections,
  whatsapp,
  related,
}: {
  eyebrow: string;
  title: string;
  intro: React.ReactNode;
  updated: string;
  sections: LegalSection[];
  whatsapp: string;
  related: { href: string; label: string };
}) {
  return (
    <>
      <section className="relative overflow-hidden bg-maroon-900 text-cream-50">
        <div className="absolute inset-0 mandala-dots opacity-[0.12]" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold-300 to-transparent" aria-hidden />
        <div className="relative mx-auto flex max-w-5xl flex-col items-center px-4 py-14 text-center sm:py-20">
          <Lotus className="h-8 w-16" />
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.3em] text-gold-300">{eyebrow}</p>
          <h1 className="mt-3 text-4xl font-semibold text-cream-50 sm:text-5xl">{title}</h1>
          <div className="mt-5 flex items-center gap-3 text-gold-300" aria-hidden>
            <span className="h-px w-12 bg-gold-300/60" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold-300" />
            <span className="h-px w-12 bg-gold-300/60" />
          </div>
          <p className="mt-5 text-sm text-cream-200/80">Last updated {updated}</p>
        </div>
      </section>

      <div className="festive-bg">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[230px_1fr]">
          <aside className="hidden lg:block">
            <nav aria-label="Contents" className="sticky top-28 rounded-2xl border border-gold-100 bg-white/70 p-5 backdrop-blur">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-maroon-700">
                <ScrollText className="h-4 w-4" /> Contents
              </p>
              <ol className="mt-4 space-y-2 text-sm">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="flex gap-2 text-ink-soft hover:text-maroon-700">
                      <span className="w-5 shrink-0 font-semibold text-gold-600">{i + 1}.</span>
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <article className="rounded-[1.75rem] border-2 border-gold-300/70 bg-white p-1.5 shadow-[0_24px_60px_-30px_rgba(61,12,23,0.35)]">
            <div className="rounded-[1.4rem] border border-gold-100 bg-cream-50 px-5 py-8 sm:px-10 sm:py-12">
              <div className="legal-doc text-[0.97rem]">
                <div className="border-b border-gold-100 pb-6 text-ink-soft">{intro}</div>
                {sections.map((s, i) => (
                  <section key={s.id} id={s.id} className="scroll-mt-28 border-b border-gold-100/70 py-7 last:border-b-0">
                    <h2 className="flex items-baseline gap-3 text-xl font-semibold text-maroon-800 sm:text-2xl">
                      <span className="flex h-8 w-8 shrink-0 translate-y-0.5 items-center justify-center rounded-full border border-gold-300 bg-gold-50 font-sans text-sm font-bold text-gold-600">
                        {i + 1}
                      </span>
                      {s.title}
                    </h2>
                    <div className="mt-3 pl-11">{s.body}</div>
                  </section>
                ))}
              </div>

              <div className="mt-6 flex flex-col items-center gap-4 rounded-2xl bg-maroon-900 px-6 py-7 text-center text-cream-100 sm:flex-row sm:text-left">
                <div className="flex-1">
                  <p className="font-[family-name:var(--font-script)] text-2xl font-bold text-gold-300">Have a question?</p>
                  <p className="mt-1 text-sm text-cream-200/85">Message us on WhatsApp — we&apos;re happy to help, Monday to Sunday.</p>
                </div>
                <a href={waLink(whatsapp, "Namaste Shubh Sajawat! 🙏 I have a question about your policies.")} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp shrink-0">
                  <WhatsAppIcon className="h-5 w-5" /> WhatsApp us
                </a>
              </div>
              <p className="mt-6 text-center text-sm text-ink-soft">
                See also: <Link href={related.href} className="font-semibold text-maroon-700 underline decoration-gold-300 underline-offset-4 hover:text-maroon-900">{related.label}</Link>
              </p>
            </div>
          </article>
        </div>
      </div>
    </>
  );
}
