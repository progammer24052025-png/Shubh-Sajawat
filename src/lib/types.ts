export type GroupId = "festivals" | "events" | "home-decor" | "lighting-gifting";

/** Who an item is sold to: single pieces, bulk only, or both. */
export type Availability = "retail" | "wholesale" | "both";

/** Colour family used for placeholder visuals and accents. */
export type Tone = "saffron" | "maroon" | "magenta" | "teal" | "gold" | "rose";

export type IconKey =
  | "diya"
  | "coins"
  | "flower"
  | "sparkles"
  | "rings"
  | "heart"
  | "baby"
  | "balloon"
  | "door"
  | "palette"
  | "square"
  | "lights"
  | "gift"
  | "star";

export interface Collection {
  slug: string;
  name: string;
  group: GroupId;
  tagline: string;
  description: string;
  icon: IconKey;
  tone: Tone;
  image?: string;
  order: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  collection: string;
  description: string;
  /** Starting price in rupees. Empty = "Price on enquiry". */
  priceFrom?: number;
  /** e.g. "per pair", "per piece", "per set" */
  unit?: string;
  availability: Availability;
  /** Minimum order quantity for wholesale buyers. */
  moq?: number;
  images: string[];
  featured?: boolean;
  isNew?: boolean;
  inStock?: boolean;
  tags?: string[];
  createdAt?: number;
}

export interface EventPackage {
  id: string;
  name: string;
  tier: "Essential" | "Classic" | "Grand";
  includes: string[];
  priceFrom?: number;
  note?: string;
}

export interface StoreSettings {
  phone: string;
  whatsapp: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  pincode: string;
  hours: string;
  instagram: string;
  announcement: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage?: string;
  deliveryNote: string;
}

export interface GalleryItem {
  id: string;
  image: string;
  caption: string;
  occasion?: string;
  createdAt?: number;
}

export interface Catalog {
  collections: Collection[];
  products: Product[];
  settings: StoreSettings;
  packages: EventPackage[];
  gallery: GalleryItem[];
  /** true when data came from Firebase, false when using the starter catalogue. */
  live: boolean;
}

export interface EnquiryItem {
  slug: string;
  name: string;
  qty: number;
  mode: "retail" | "wholesale";
}

export interface EnquiryRecord {
  items: EnquiryItem[];
  source: "product" | "list" | "wholesale" | "event" | "general";
  note?: string;
  createdAt: number;
}
