"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ClipboardList, Menu, Phone, X } from "lucide-react";
import { NAV } from "@/lib/config";
import { cn } from "@/lib/utils";
import { SiteSearch } from "./site-search";
import { useStore } from "./store-provider";

export function Header() {
  const pathname = usePathname();
  const { count, settings } = useStore();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40">
      {settings.announcement && (
        <div className="bg-maroon-800 px-4 py-1.5 text-center text-[12px] font-medium text-gold-100 sm:text-xs">
          {settings.announcement}
        </div>
      )}
      <div className="border-b border-gold-100 bg-cream-50/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/logo.jpg" alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover ring-2 ring-gold-100" />
            <span className="whitespace-nowrap leading-tight">
              <span className="block font-[family-name:var(--font-script)] text-[1.45rem] font-bold text-maroon-800">Shubh Sajawat</span>
              <span className="-mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-saffron-600">Seasonal decorations</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main">
            {NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                    active ? "bg-maroon-50 text-maroon-700" : "text-ink-soft hover:bg-cream-100 hover:text-maroon-700",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <SiteSearch />
            <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hidden items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-maroon-700 hover:bg-maroon-50 md:flex xl:hidden 2xl:flex">
              <Phone className="h-4 w-4" /> {settings.phone}
            </a>
            <Link
              href="/enquiry"
              className="relative flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-maroon-700 px-3.5 text-sm font-semibold text-cream-50 hover:bg-maroon-800"
              aria-label={`Enquiry list, ${count} items`}
            >
              <ClipboardList className="h-4 w-4" />
              <span className="hidden sm:inline">Enquiry list</span>
              {count > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-400 px-1 text-[11px] font-bold text-maroon-900">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-maroon-800 hover:bg-maroon-50 xl:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        <div className="toran-multi" aria-hidden />
      </div>

      {open && (
        <div className="absolute inset-x-0 top-full z-40 h-[calc(100dvh-100px)] overflow-y-auto border-t border-gold-100 bg-cream-50 shadow-xl xl:hidden">
          <nav className="flex flex-col gap-1 px-4 py-4" aria-label="Mobile">
            {[{ href: "/", label: "Home" }, ...NAV, { href: "/about", label: "About us" }, { href: "/faq", label: "FAQ" }].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-2xl px-4 py-3.5 text-base font-medium",
                  pathname === item.href ? "bg-maroon-50 text-maroon-700" : "text-ink hover:bg-cream-100",
                )}
              >
                {item.label}
              </Link>
            ))}
            <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="btn btn-outline mt-4">
              <Phone className="h-4 w-4" /> Call {settings.phone}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
