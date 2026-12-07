// Starter catalogue. Used when Firebase is not configured, and written into
// Firebase from Admin → Settings → "Load starter catalogue".
//
// Prices are intentionally left empty ("Price on enquiry") and images are
// placeholders until the shop shares real photos and rates.

import type { Collection, EventPackage, Product } from "./types";

export const SEED_COLLECTIONS: Collection[] = [
  // Festivals
  { slug: "diwali", name: "Diwali Décor", group: "festivals", tagline: "Light up every corner", description: "Torans, hangings, rangolis, diyas and lights to dress your home and shop for Diwali.", icon: "diya", tone: "saffron", order: 1 },
  { slug: "dhanteras", name: "Dhanteras Items", group: "festivals", tagline: "Welcome Lakshmi home", description: "Lakshmi charan, shubh-labh, kalash décor and puja essentials for Dhanteras.", icon: "coins", tone: "gold", order: 2 },
  { slug: "navratri", name: "Navratri Shringaar", group: "festivals", tagline: "Nine nights of colour", description: "Mataji shringaar, chunri, garba décor and mandap decoration for Navratri.", icon: "flower", tone: "magenta", order: 3 },
  { slug: "ganpati", name: "Ganpati Celebration", group: "festivals", tagline: "Ganpati Bappa Morya", description: "Makhar and backdrop décor, flower hangings, aasans and lights for Ganesh Chaturthi.", icon: "sparkles", tone: "rose", order: 4 },
  // Events
  { slug: "wedding", name: "Wedding Décor", group: "events", tagline: "For the big day", description: "Entrance torans, mandap hangings, flower strings and haldi-mehendi décor.", icon: "rings", tone: "maroon", order: 5 },
  { slug: "engagement", name: "Engagement & Ring Ceremony", group: "events", tagline: "A beautiful beginning", description: "Backdrops, name boards, ring platters and stage décor for engagements.", icon: "heart", tone: "rose", order: 6 },
  { slug: "baby-shower", name: "Baby Shower & Godh Bharai", group: "events", tagline: "Celebrate the little one", description: "Seemant and godh bharai décor, themed backdrops and balloon setups.", icon: "baby", tone: "teal", order: 7 },
  { slug: "balloon-decoration", name: "Balloon Decoration", group: "events", tagline: "Setups for every party", description: "Balloon arches, garlands, backdrops and birthday setups — done at your venue.", icon: "balloon", tone: "magenta", order: 8 },
  // Home décor
  { slug: "torans", name: "Door & Mandir Torans", group: "home-decor", tagline: "The first thing guests see", description: "Fancy toran jodis, door torans, mandir torans and side hangings.", icon: "door", tone: "maroon", order: 9 },
  { slug: "woolen-rangoli", name: "Woolen Rangoli", group: "home-decor", tagline: "Reusable, ready-made rangoli", description: "Handmade woolen and readymade rangolis in many sizes and designs.", icon: "palette", tone: "teal", order: 10 },
  { slug: "aasans", name: "Decorative Aasans", group: "home-decor", tagline: "For puja and seating", description: "Embroidered and mirror-work aasans for puja, mandir and guests.", icon: "square", tone: "gold", order: 11 },
  // Lighting & gifting
  { slug: "lights-diyas", name: "Lights & Diyas", group: "lighting-gifting", tagline: "Glow that lasts", description: "Festive string lights, LED diyas, decorative diyas and candles.", icon: "lights", tone: "saffron", order: 12 },
  { slug: "gifting", name: "Gifting Envelopes", group: "lighting-gifting", tagline: "Give it beautifully", description: "Shagun envelopes, money covers and decorative gift packs.", icon: "gift", tone: "rose", order: 13 },
];

type SeedInput = Omit<Product, "id" | "slug" | "images"> & { images?: string[] };

function p(input: SeedInput): Product {
  const slug = input.name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return { id: slug, slug, images: [], inStock: true, ...input };
}

export const SEED_PRODUCTS: Product[] = [
  // Diwali
  p({ name: "Diwali Door Toran with Bells", collection: "diwali", description: "Bright bead-and-bell door toran that makes the entrance festive the moment guests arrive.", unit: "per piece", availability: "both", moq: 12, featured: true, isNew: true }),
  p({ name: "Marigold Hanging Strings", collection: "diwali", description: "Long-lasting artificial marigold strings for doors, walls, windows and balconies.", unit: "per set", availability: "both", moq: 25 }),
  p({ name: "Lakshmi Charan Stickers", collection: "diwali", description: "Lakshmi paduka stickers for the entrance and puja room — quick to put up, easy to remove.", unit: "per pack", availability: "both", moq: 50 }),
  p({ name: "Shubh Labh Wall Hanging", collection: "diwali", description: "Decorative shubh-labh pair to hang beside the main door or mandir.", unit: "per pair", availability: "both", moq: 24, featured: true }),
  // Dhanteras
  p({ name: "Decorative Kalash Set", collection: "dhanteras", description: "Painted and embellished kalash set for Dhanteras and Lakshmi puja.", unit: "per set", availability: "both", moq: 12 }),
  p({ name: "Puja Thali Décor Set", collection: "dhanteras", description: "Decorated puja thali with matching small items for festive puja.", unit: "per set", availability: "both", moq: 12, isNew: true }),
  // Navratri
  p({ name: "Mataji Shringaar Set", collection: "navratri", description: "Complete shringaar set for Mataji — chunri, mukut, haar and more.", unit: "per set", availability: "both", moq: 12, featured: true }),
  p({ name: "Navratri Chunri", collection: "navratri", description: "Gota and mirror-work chunri for Mataji and mandap décor.", unit: "per piece", availability: "both", moq: 24 }),
  p({ name: "Garba Mandap Hangings", collection: "navratri", description: "Colourful hangings and jhumars for society and home garba mandaps.", unit: "per set", availability: "both", moq: 10 }),
  // Ganpati
  p({ name: "Ganpati Makhar Backdrop", collection: "ganpati", description: "Ready backdrop for Ganpati sthapana — sets up in minutes at home.", unit: "per piece", availability: "both", moq: 6, featured: true, isNew: true }),
  p({ name: "Flower Curtain Hangings", collection: "ganpati", description: "Artificial flower curtains for the Ganpati backdrop and mandap.", unit: "per set", availability: "both", moq: 12 }),
  p({ name: "Ganpati Aasan & Chowki Cover", collection: "ganpati", description: "Embroidered aasan and chowki cover for Ganpati sthapana.", unit: "per set", availability: "both", moq: 12 }),
  // Wedding
  p({ name: "Wedding Entrance Toran", collection: "wedding", description: "Grand entrance toran for wedding homes and venues.", unit: "per piece", availability: "both", moq: 6, featured: true }),
  p({ name: "Haldi & Mehendi Décor Kit", collection: "wedding", description: "Yellow-and-green décor kit with hangings, umbrellas and props for haldi and mehendi.", unit: "per kit", availability: "both", moq: 4 }),
  p({ name: "Mandap Flower Strings", collection: "wedding", description: "Artificial rose and mogra strings for mandap pillars and canopies.", unit: "per set", availability: "both", moq: 20 }),
  // Engagement
  p({ name: "Ring Ceremony Platter", collection: "engagement", description: "Decorated ring platter for the engagement ceremony.", unit: "per piece", availability: "both", moq: 6 }),
  p({ name: "Engagement Name Board", collection: "engagement", description: "Custom name board for the stage or entrance — share names on WhatsApp.", unit: "per piece", availability: "retail" }),
  // Baby shower
  p({ name: "Godh Bharai Décor Set", collection: "baby-shower", description: "Backdrop, hangings and seating décor for godh bharai and seemant.", unit: "per set", availability: "both", moq: 4, isNew: true }),
  p({ name: "Oh Baby Balloon Backdrop", collection: "baby-shower", description: "Pastel balloon backdrop with \"Oh Baby\" foil letters.", unit: "per setup", availability: "retail" }),
  // Balloon
  p({ name: "Birthday Balloon Arch", collection: "balloon-decoration", description: "Balloon arch in your choice of colours, set up at your home or venue.", unit: "per setup", availability: "retail", featured: true }),
  p({ name: "Metallic Balloon Pack", collection: "balloon-decoration", description: "Chrome and metallic balloons for DIY décor.", unit: "per pack of 50", availability: "both", moq: 10 }),
  p({ name: "Foil Letter & Number Balloons", collection: "balloon-decoration", description: "Gold and silver foil letters and numbers for names and ages.", unit: "per piece", availability: "both", moq: 50 }),
  // Torans
  p({ name: "Fancy Toran Jodi", collection: "torans", description: "Matching pair of fancy torans for the main door — our most loved design family.", unit: "per pair", availability: "both", moq: 12, featured: true }),
  p({ name: "Mandir Toran", collection: "torans", description: "Small toran sized for home mandirs and puja corners.", unit: "per piece", availability: "both", moq: 24 }),
  p({ name: "Bead Work Door Toran", collection: "torans", description: "Traditional bead-work toran with hanging latkans.", unit: "per piece", availability: "both", moq: 12, isNew: true }),
  p({ name: "Side Hanging Latkans", collection: "torans", description: "Decorative side hangings to pair with any door toran.", unit: "per pair", availability: "both", moq: 24 }),
  // Woolen rangoli
  p({ name: "Woolen Rangoli – Round", collection: "woolen-rangoli", description: "Handmade round woolen rangoli. Reusable year after year.", unit: "per piece", availability: "both", moq: 12, featured: true }),
  p({ name: "Woolen Rangoli – Corner Set", collection: "woolen-rangoli", description: "Set of corner rangoli pieces to frame the doorway.", unit: "per set", availability: "both", moq: 12 }),
  p({ name: "Readymade Kundan Rangoli", collection: "woolen-rangoli", description: "Kundan and stone rangoli pieces you can arrange in any pattern.", unit: "per set", availability: "both", moq: 12 }),
  // Aasans
  p({ name: "Mirror Work Aasan", collection: "aasans", description: "Embroidered mirror-work aasan for puja and guests.", unit: "per piece", availability: "both", moq: 12 }),
  p({ name: "Velvet Puja Aasan", collection: "aasans", description: "Soft velvet aasan with gota border.", unit: "per piece", availability: "both", moq: 12 }),
  // Lights & diyas
  p({ name: "LED String Lights", collection: "lights-diyas", description: "Warm-white and multicolour string lights for homes, shops and mandaps.", unit: "per piece", availability: "both", moq: 20, featured: true }),
  p({ name: "Decorative Clay Diyas", collection: "lights-diyas", description: "Hand-painted clay diyas in festive colours.", unit: "per dozen", availability: "both", moq: 10 }),
  p({ name: "Water-Sensor LED Diyas", collection: "lights-diyas", description: "LED diyas that glow when water is added — safe and reusable.", unit: "per pack", availability: "both", moq: 10, isNew: true }),
  // Gifting
  p({ name: "Shagun Envelopes", collection: "gifting", description: "Decorative shagun envelopes for weddings and festivals.", unit: "per pack", availability: "both", moq: 25, featured: true }),
  p({ name: "Designer Money Covers", collection: "gifting", description: "Embroidered money covers for gifting on special occasions.", unit: "per pack", availability: "both", moq: 25 }),
];

export const SEED_PACKAGES: EventPackage[] = [
  {
    id: "essential",
    name: "Essential Setup",
    tier: "Essential",
    includes: ["Balloon garland on one wall", "Foil name or age letters", "Theme colours of your choice", "Setup at your home"],
    note: "Good for home birthdays and small get-togethers.",
  },
  {
    id: "classic",
    name: "Classic Setup",
    tier: "Classic",
    includes: ["Balloon arch with backdrop", "Name board or neon-style sign", "Table and cake-table décor", "Setup and removal"],
    note: "Our most booked option for birthdays and baby showers.",
  },
  {
    id: "grand",
    name: "Grand Setup",
    tier: "Grand",
    includes: ["Full stage or entrance décor", "Floral and balloon combination", "Themed props and lighting", "Setup and removal at your venue"],
    note: "For engagements, godh bharai and larger functions.",
  },
];
