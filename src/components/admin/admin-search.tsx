"use client";

import { useCallback, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { SearchPalette, useSearchShortcut } from "@/components/search-palette";
import { SETTINGS_SECTIONS } from "@/lib/admin-settings-fields";
import { logout, readNode } from "@/lib/firebase";
import type { SearchItem } from "@/lib/search";
import type { Collection, EnquiryRecord, EventPackage, GalleryItem, Product } from "@/lib/types";
import { AVAILABILITY_LABEL, cn, formatPrice } from "@/lib/utils";

const SOURCE_LABEL: Record<string, string> = { product: "Product enquiry", list: "Enquiry list", wholesale: "Wholesale form", event: "Event décor form", general: "General enquiry" };
const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

function dateWords(ts?: number) {
  if (!ts) return "";
  const d = new Date(ts);
  const today = new Date();
  const days = Math.floor((today.setHours(0, 0, 0, 0) - new Date(ts).setHours(0, 0, 0, 0)) / 86_400_000);
  const rel = days === 0 ? "today" : days === 1 ? "yesterday" : days < 7 ? "this week" : "";
  return `${dateFmt.format(d)} ${d.toLocaleString("en-IN", { month: "long" })} ${rel}`;
}

const PAGES: SearchItem[] = [
  { id: "dashboard", group: "Pages", title: "Dashboard", subtitle: "Counts and photo storage status", href: "/admin", keywords: "home overview" },
  { id: "products", group: "Pages", title: "Products", subtitle: "Add, edit and delete products", href: "/admin/products", keywords: "catalogue items stock" },
  { id: "collections", group: "Pages", title: "Collections", subtitle: "Festival and occasion categories", href: "/admin/collections", keywords: "categories" },
  { id: "gallery", group: "Pages", title: "Gallery", subtitle: "Photos of past setups", href: "/admin/gallery", keywords: "photos past work" },
  { id: "enquiries", group: "Pages", title: "Enquiries", subtitle: "WhatsApp enquiries started on the website", href: "/admin/enquiries", keywords: "orders leads messages" },
  { id: "settings", group: "Pages", title: "Settings", subtitle: "Store details, banner and packages", href: "/admin/settings", keywords: "store details" },
];

function quickActions(): SearchItem[] {
  return [
    { id: "add-product", group: "Quick actions", title: "Add a new product", href: "/admin/products?new=1", keywords: "create new product item" },
    { id: "add-collection", group: "Quick actions", title: "Add a new collection", href: "/admin/collections?new=1", keywords: "create category" },
    { id: "add-gallery", group: "Quick actions", title: "Add gallery photos", href: "/admin/gallery?focus=gallery-form", keywords: "upload photo" },
    { id: "seed", group: "Quick actions", title: "Load starter catalogue", href: "/admin?focus=seed-catalogue", keywords: "seed import sample default" },
    { id: "add-package", group: "Quick actions", title: "Edit event décor packages", href: "/admin/settings?focus=packages", keywords: "event package price" },
    { id: "site", group: "Quick actions", title: "View the website", subtitle: "Opens in a new tab", href: `${typeof window === "undefined" ? "" : window.location.origin}/`, keywords: "open site live preview" },
    { id: "logout", group: "Quick actions", title: "Sign out", action: () => void logout(), keywords: "log out logout exit" },
  ];
}

async function loadAdminIndex(): Promise<SearchItem[]> {
  const [products, collections, gallery, enquiries, packages] = await Promise.all([
    readNode<Record<string, Product>>("products"),
    readNode<Record<string, Collection>>("collections"),
    readNode<Record<string, GalleryItem>>("gallery"),
    readNode<Record<string, EnquiryRecord>>("enquiries").catch(() => null),
    readNode<Record<string, EventPackage>>("packages"),
  ]);
  const colName = new Map(Object.values(collections ?? {}).map((c) => [c.slug, c.name]));
  const items: SearchItem[] = [];

  for (const p of Object.values(products ?? {})) {
    if (!p?.id) continue;
    items.push({
      id: p.id,
      group: "Products",
      title: p.name,
      subtitle: [colName.get(p.collection) ?? p.collection, formatPrice(p.priceFrom) ?? "On enquiry", AVAILABILITY_LABEL[p.availability], p.inStock === false ? "Out of stock" : ""].filter(Boolean).join(" · "),
      image: p.images?.[0],
      href: `/admin/products?edit=${encodeURIComponent(p.id)}`,
      keywords: [p.slug, p.description, ...(p.tags ?? []), p.featured ? "featured" : "", p.isNew ? "new arrival" : "", p.inStock === false ? "out of stock sold out" : "in stock", p.moq ? `moq ${p.moq}` : ""].join(" "),
    });
  }
  for (const c of Object.values(collections ?? {})) {
    if (!c?.slug) continue;
    items.push({ id: c.slug, group: "Collections", title: c.name, subtitle: c.tagline, image: c.image, href: `/admin/collections?edit=${encodeURIComponent(c.slug)}`, keywords: `${c.slug} ${c.group} ${c.description ?? ""}` });
  }
  Object.values(packages ?? {}).forEach((p, i) => {
    if (!p) return;
    items.push({ id: p.id || String(i), group: "Event packages", title: p.name, subtitle: `${p.tier} · ${formatPrice(p.priceFrom) ?? "On enquiry"}`, href: `/admin/settings?focus=package-${i}`, keywords: `${p.tier} ${(p.includes ?? []).join(" ")} ${p.note ?? ""} event decor package` });
  });
  for (const g of Object.values(gallery ?? {})) {
    if (!g?.id) continue;
    items.push({ id: g.id, group: "Gallery", title: g.caption || g.occasion || "Gallery photo", subtitle: g.occasion, image: g.image, href: `/admin/gallery?focus=${encodeURIComponent(g.id)}`, keywords: "gallery photo" });
  }
  for (const [id, e] of Object.entries(enquiries ?? {})) {
    if (!e) continue;
    const names = (e.items ?? []).map((i) => `${i.name} ×${i.qty}`).join(", ");
    items.push({
      id,
      group: "Enquiries",
      title: names || SOURCE_LABEL[e.source] || "Enquiry",
      subtitle: `${SOURCE_LABEL[e.source] ?? e.source} · ${e.createdAt ? dateFmt.format(e.createdAt) : ""}`,
      href: `/admin/enquiries?focus=${encodeURIComponent(id)}`,
      keywords: `${e.source} ${e.note ?? ""} ${dateWords(e.createdAt)} ${(e.items ?? []).map((i) => i.mode).join(" ")} enquiry`,
    });
  }
  for (const section of SETTINGS_SECTIONS) {
    for (const f of section.fields) {
      items.push({ id: f.key, group: "Settings", title: f.label, subtitle: section.title, href: `/admin/settings?focus=s-${f.key}`, keywords: `${f.key} ${f.hint ?? ""} setting` });
    }
  }
  items.push({ id: "heroImage", group: "Settings", title: "Banner photo (home page)", subtitle: "Home page banner", href: "/admin/settings?focus=hero-image", keywords: "hero image banner picture photo" });

  return [...items, ...quickActions(), ...PAGES];
}

/** Admin search: a button (sidebar or top bar) plus Ctrl+K / "/" anywhere in admin. */
export function AdminSearch({ variant }: { variant: "sidebar" | "icon" }) {
  const [open, setOpen] = useState(false);
  const suggestions = useMemo(() => quickActions().slice(0, 5), []);
  const load = useCallback(loadAdminIndex, []);
  // Only the sidebar instance listens for the shortcut, so it opens once.
  return (
    <>
      {variant === "sidebar" ? (
        <>
          <ShortcutListener setOpen={setOpen} />
          <button
            onClick={() => setOpen(true)}
            className="mx-3 mb-3 hidden w-[calc(100%-1.5rem)] items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-left text-sm text-cream-200/80 hover:bg-white/15 lg:flex"
          >
            <Search className="h-4 w-4" />
            <span className="flex-1">Search anything…</span>
            <kbd className="rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold">Ctrl K</kbd>
          </button>
        </>
      ) : (
        <button onClick={() => setOpen(true)} aria-label="Search admin" className={cn("flex h-9 w-9 items-center justify-center rounded-full text-cream-200/90 hover:bg-white/10 lg:hidden")}>
          <Search className="h-5 w-5" />
        </button>
      )}
      <SearchPalette
        open={open}
        onClose={() => setOpen(false)}
        load={load}
        placeholder="Search products, enquiries, settings…"
        storageKey="shubh-admin-recent-search"
        suggestions={suggestions}
      />
    </>
  );
}

function ShortcutListener({ setOpen }: { setOpen: (v: boolean) => void }) {
  useSearchShortcut(setOpen);
  return null;
}
