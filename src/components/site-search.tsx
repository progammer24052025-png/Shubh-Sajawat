"use client";

import { useCallback, useState } from "react";
import { Search } from "lucide-react";
import { SearchPalette, useSearchShortcut } from "@/components/search-palette";
import type { SearchItem } from "@/lib/search";

let cached: Promise<SearchItem[]> | null = null;
function loadSiteIndex() {
  cached ??= fetch("/search-index.json")
    .then((r) => (r.ok ? (r.json() as Promise<SearchItem[]>) : []))
    .catch(() => {
      cached = null;
      return [];
    });
  return cached;
}

const SUGGESTIONS: SearchItem[] = [
  { id: "s-diwali", group: "Popular", title: "Diwali décor", href: "/collections/diwali" },
  { id: "s-event", group: "Popular", title: "Balloon & event decoration", href: "/event-decoration" },
  { id: "s-shop", group: "Popular", title: "Shop all products", href: "/products" },
  { id: "s-wholesale", group: "Popular", title: "Wholesale enquiries", href: "/wholesale" },
  { id: "s-visit", group: "Popular", title: "Store address & timings", href: "/visit" },
];

/** Search button for the website header; also opens on Ctrl+K or "/". */
export function SiteSearch() {
  const [open, setOpen] = useState(false);
  useSearchShortcut(setOpen);
  const load = useCallback(loadSiteIndex, []);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search products"
        className="flex h-10 items-center gap-2 rounded-full border border-gold-200 bg-white/70 px-3 text-sm text-ink-soft hover:border-gold-300 hover:text-maroon-700 lg:w-48"
      >
        <Search className="h-4 w-4 text-maroon-700" />
        <span className="hidden flex-1 text-left lg:inline">Search décor…</span>
        <kbd className="hidden rounded-md bg-cream-100 px-1.5 py-0.5 text-[10px] font-semibold lg:inline">Ctrl K</kbd>
      </button>
      <SearchPalette
        open={open}
        onClose={() => setOpen(false)}
        load={load}
        placeholder="Search torans, diyas, balloons, wholesale…"
        storageKey="shubh-site-recent-search"
        suggestions={SUGGESTIONS}
      />
    </>
  );
}
