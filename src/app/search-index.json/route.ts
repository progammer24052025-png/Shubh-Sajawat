// Small JSON index for the website search box, cached with the catalogue
// (refreshed whenever an admin saves, via the "catalog" tag).
import { getCatalog } from "@/lib/catalog";
import { AVAILABILITY_LABEL, formatPrice } from "@/lib/utils";
import type { SearchItem } from "@/lib/search";

export const revalidate = 60;

const PAGES: SearchItem[] = [
  { id: "shop", group: "Pages", title: "Shop all products", href: "/products", keywords: "catalogue browse buy" },
  { id: "collections", group: "Pages", title: "All collections", href: "/collections", keywords: "categories festivals" },
  { id: "event", group: "Pages", title: "Event & balloon decoration", subtitle: "Packages for weddings, birthdays, baby showers", href: "/event-decoration", keywords: "balloon wedding birthday baby shower engagement package setup" },
  { id: "wholesale", group: "Pages", title: "Wholesale enquiries", subtitle: "Bulk orders for shops and resellers", href: "/wholesale", keywords: "bulk moq dealer reseller" },
  { id: "gallery", group: "Pages", title: "Gallery of past setups", href: "/gallery", keywords: "photos work decoration" },
  { id: "visit", group: "Pages", title: "Visit the store", subtitle: "Address, map and opening hours", href: "/visit", keywords: "address location map directions hours timing nilgiri surat contact" },
  { id: "enquiry", group: "Pages", title: "My enquiry list", href: "/enquiry", keywords: "cart list order" },
  { id: "about", group: "Pages", title: "About Shubh Sajawat", href: "/about", keywords: "about us story" },
  { id: "faq", group: "Pages", title: "FAQ", subtitle: "Delivery, payment, returns", href: "/faq", keywords: "questions help delivery payment return" },
  { id: "privacy", group: "Pages", title: "Privacy policy", href: "/privacy", keywords: "privacy data" },
  { id: "terms", group: "Pages", title: "Terms & conditions", href: "/terms", keywords: "terms refund cancellation return policy" },
];

export async function GET() {
  const { products, collections, settings } = await getCatalog();
  const colName = new Map(collections.map((c) => [c.slug, c.name]));
  const items: SearchItem[] = [
    ...products.map((p) => ({
      id: p.slug,
      group: "Products",
      title: p.name,
      subtitle: [colName.get(p.collection), formatPrice(p.priceFrom) ? `from ${formatPrice(p.priceFrom)}` : "Price on enquiry", AVAILABILITY_LABEL[p.availability], p.inStock === false ? "Out of stock" : ""].filter(Boolean).join(" · "),
      image: p.images[0],
      href: `/products/${p.slug}`,
      keywords: [colName.get(p.collection), ...(p.tags ?? []), p.description?.slice(0, 160), p.isNew ? "new" : ""].filter(Boolean).join(" "),
    })),
    ...collections.map((c) => ({ id: c.slug, group: "Collections", title: c.name, subtitle: c.tagline, image: c.image, href: `/collections/${c.slug}`, keywords: `${c.group} ${c.description ?? ""}` })),
    ...PAGES,
    { id: "whatsapp", group: "Contact", title: "Chat on WhatsApp", subtitle: settings.phone, href: `https://wa.me/${settings.whatsapp}`, keywords: "whatsapp chat order call contact phone" },
  ];
  return Response.json(items, { headers: { "cache-control": "public, s-maxage=60, stale-while-revalidate=600" } });
}
