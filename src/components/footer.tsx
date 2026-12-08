/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Clock, MapPin, Phone } from "lucide-react";
import { BRAND, DEVELOPER, NAV } from "@/lib/config";
import type { Collection, StoreSettings } from "@/lib/types";
import { waLink } from "@/lib/whatsapp";
import { InstagramIcon, WhatsAppIcon } from "./icons";

export function Footer({ settings, collections }: { settings: StoreSettings; collections: Collection[] }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-20 bg-maroon-900 text-cream-100">
      <div className="toran" aria-hidden />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="" width={52} height={52} className="h-13 w-13 rounded-full bg-white object-cover" />
            <div>
              <p className="font-[family-name:var(--font-script)] text-2xl font-bold text-gold-300">{BRAND.name}</p>
              <p className="text-xs uppercase tracking-[0.2em] text-cream-200/70">Seasonal decorations</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-cream-200/80">
            {BRAND.tagline}. {BRAND.promise} — retail and wholesale décor for every festival and function.
          </p>
          <div className="mt-5 flex gap-2">
            <a href={waLink(settings.whatsapp, "Namaste Shubh Sajawat! 🙏")} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-[#1fa855]">
              <WhatsAppIcon className="h-5 w-5" />
            </a>
            <a href={settings.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-magenta-500">
              <InstagramIcon className="h-5 w-5" />
            </a>
            <a href={`tel:${settings.phone.replace(/\s/g, "")}`} aria-label="Call" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-saffron-500">
              <Phone className="h-5 w-5" />
            </a>
          </div>
        </div>

        <div>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.15em] text-gold-300">Shop by occasion</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm md:grid-cols-1">
            {collections.slice(0, 8).map((c) => (
              <li key={c.slug}>
                <Link href={`/collections/${c.slug}`} className="text-cream-200/80 hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.15em] text-gold-300">Explore</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm md:grid-cols-1">
            {[...NAV, { href: "/about", label: "About us" }, { href: "/faq", label: "FAQ" }, { href: "/enquiry", label: "Enquiry list" }].map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="text-cream-200/80 hover:text-white">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.15em] text-gold-300">Visit the store</h2>
          <ul className="mt-4 space-y-3 text-sm text-cream-200/85">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
              <span>
                {settings.addressLine1}, {settings.addressLine2},<br />
                {settings.city} {settings.pincode}
              </span>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
              <span>{settings.hours}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
              <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hover:text-white">
                {settings.phone}
              </a>
            </li>
          </ul>
          <Link href="/visit" className="btn btn-gold mt-5 text-sm">
            Get directions
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 pb-24 pt-5 text-xs text-cream-200/60 sm:flex-row sm:px-6 sm:pb-5 sm:pr-28">
          <p>
            © {year} {BRAND.name}, Surat. All rights reserved.
          </p>
          <p>
            Designed &amp; developed by{" "}
            <a href={DEVELOPER.url} target="_blank" rel="noopener author" className="font-semibold text-gold-200 hover:text-white">
              {DEVELOPER.name}
            </a>
          </p>
          <p className="flex gap-4">
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <Link href="/admin" className="hover:text-white">Staff login</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
