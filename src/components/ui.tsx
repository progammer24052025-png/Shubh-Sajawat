import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Lotus } from "./icons";

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
  action?: { href: string; label: string };
}) {
  return (
    <div className={cn("mb-8 flex flex-col gap-3 sm:mb-10", align === "center" ? "items-center text-center" : "items-start sm:flex-row sm:items-end sm:justify-between")}>
      <div className={cn(align === "center" && "flex flex-col items-center")}>
        {align === "center" && <Lotus className="mb-2 h-6 w-12" />}
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.22em] text-saffron-600">{eyebrow}</p>}
        <h2 className="mt-1.5 text-[1.85rem] font-semibold leading-tight text-maroon-900 sm:text-4xl">{title}</h2>
        {subtitle && <p className={cn("mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-ink-soft", align === "center" && "mx-auto")}>{subtitle}</p>}
      </div>
      {action && (
        <Link href={action.href} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-maroon-700 hover:text-maroon-900">
          {action.label} <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export function PageHero({ eyebrow, title, subtitle, children }: { eyebrow?: string; title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <section className="festive-bg relative overflow-hidden border-b border-gold-100">
      <div className="absolute inset-0 mandala-dots opacity-40" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.22em] text-saffron-600">{eyebrow}</p>}
        <h1 className="mt-2 max-w-3xl text-[2.1rem] font-semibold leading-[1.1] text-maroon-900 sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}

export function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-ink-soft">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-3 w-3 opacity-50" />}
            {item.href ? (
              <Link href={item.href} className="hover:text-maroon-700">
                {item.label}
              </Link>
            ) : (
              <span className="font-medium text-maroon-800">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto max-w-7xl px-4 sm:px-6", className)}>{children}</div>;
}
