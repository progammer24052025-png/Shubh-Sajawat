import type { GroupId, StoreSettings } from "./types";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://shubhsajawat.vercel.app").replace(/\/+$/, "");

export const BRAND = {
  name: "Shubh Sajawat",
  tagline: "Festive décor, beautifully curated",
  promise: "Best quality at low price",
  description:
    "Shubh Sajawat is a festive decoration shop in Nilgiri, Surat — torans, woolen rangolis, diyas, lights, Navratri shringaar, Ganpati décor, wedding and balloon decoration. Retail and wholesale.",
  instagramHandle: "shubh_sajawat_surat",
};

export const DEFAULT_SETTINGS: StoreSettings = {
  phone: "+91 90540 95859",
  whatsapp: "919054095859",
  addressLine1: "148, Santoshi Nagar",
  addressLine2: "Opp. Shanti Nagar, Nilgiri",
  city: "Surat, Gujarat",
  pincode: "395012",
  hours: "Monday – Sunday, 10:00 AM – 9:30 PM",
  instagram: "https://www.instagram.com/shubh_sajawat_surat/",
  announcement: "Retail & wholesale festive décor in Nilgiri, Surat · Order on WhatsApp +91 90540 95859",
  heroEyebrow: "Seasonal decorations · Surat",
  heroTitle: "Make every celebration shubh",
  heroSubtitle:
    "Torans, rangolis, diyas, lights and complete event décor — a premium festive look at a budget that feels right. Walk in, or order on WhatsApp.",
  deliveryNote: "Delivery across Surat on request. Ask us on WhatsApp for outstation and bulk orders.",
};

/** Who built the website (footer credit, metadata, structured data). */
export const DEVELOPER = { name: "Rudraksh Patel", url: "https://rudraksh-portfolio-cinematic.vercel.app" };

export const OPENING = { opens: "10:00", closes: "21:30" };

export const MAP_QUERY = "Shubh Sajawat, 148 Santoshi Nagar, Nilgiri, Surat, Gujarat 395012";

export const GROUPS: { id: GroupId; name: string; blurb: string }[] = [
  { id: "festivals", name: "Festivals", blurb: "Diwali, Dhanteras, Navratri and Ganpati essentials" },
  { id: "events", name: "Events & Milestones", blurb: "Weddings, engagements, baby showers and balloon setups" },
  { id: "home-decor", name: "Traditional Home Décor", blurb: "Torans, woolen rangolis and decorative aasans" },
  { id: "lighting-gifting", name: "Lighting & Gifting", blurb: "String lights, diyas and gifting envelopes" },
];

export const NAV = [
  { href: "/collections", label: "Collections" },
  { href: "/products", label: "Shop" },
  { href: "/event-decoration", label: "Event Décor" },
  { href: "/wholesale", label: "Wholesale" },
  { href: "/gallery", label: "Gallery" },
  { href: "/visit", label: "Visit Store" },
];
