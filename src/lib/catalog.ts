// Server-side catalogue access.
//
// Public pages read the catalogue from the Firebase Realtime Database REST API
// (public-read nodes, see firebase-rules.json) and cache it for 60 seconds.
// When Firebase is not configured, or a node is empty, the starter catalogue
// in seed.ts is used, so the site always renders.

import { cache } from "react";
import { DEFAULT_SETTINGS } from "./config";
import { SEED_COLLECTIONS, SEED_PACKAGES, SEED_PRODUCTS } from "./seed";
import type { Catalog, Collection, EventPackage, GalleryItem, Product, StoreSettings } from "./types";
import { DB_ROOT, DB_URL } from "./utils";

export const firebaseConfigured = Boolean(DB_URL);

async function read<T>(path: string): Promise<T | null> {
  if (!DB_URL) return null;
  try {
    const res = await fetch(`${DB_URL}/${DB_ROOT}/${path}.json`, { next: { revalidate: 60, tags: ["catalog"] } });
    if (!res.ok) return null;
    return (await res.json()) as T | null;
  } catch {
    return null;
  }
}

function values<T>(record: Record<string, T> | T[] | null): T[] {
  if (!record) return [];
  return (Array.isArray(record) ? record : Object.values(record)).filter(Boolean);
}

function normaliseProduct(p: Product): Product {
  return {
    ...p,
    images: Array.isArray(p.images) ? p.images.filter(Boolean) : [],
    tags: Array.isArray(p.tags) ? p.tags : [],
    availability: p.availability || "both",
    inStock: p.inStock !== false,
  };
}

export const getCatalog = cache(async (): Promise<Catalog> => {
  const [collectionsRaw, productsRaw, settingsRaw, packagesRaw, galleryRaw] = await Promise.all([
    read<Record<string, Collection>>("collections"),
    read<Record<string, Product>>("products"),
    read<Partial<StoreSettings>>("settings"),
    read<Record<string, EventPackage>>("packages"),
    read<Record<string, GalleryItem>>("gallery"),
  ]);

  const collections = values(collectionsRaw);
  const products = values(productsRaw);
  const packages = values(packagesRaw);

  return {
    collections: (collections.length ? collections : SEED_COLLECTIONS).slice().sort((a, b) => (a.order ?? 99) - (b.order ?? 99)),
    products: (products.length ? products : SEED_PRODUCTS).map(normaliseProduct).sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)),
    settings: { ...DEFAULT_SETTINGS, ...(settingsRaw ?? {}) },
    packages: packages.length ? packages : SEED_PACKAGES,
    gallery: values(galleryRaw).filter((g) => g.image).sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)),
    live: products.length > 0,
  };
});

export async function getSettings() {
  return (await getCatalog()).settings;
}

export async function getCollection(slug: string) {
  const { collections, products } = await getCatalog();
  const collection = collections.find((c) => c.slug === slug);
  if (!collection) return null;
  return { collection, products: products.filter((p) => p.collection === slug) };
}

export async function getProduct(slug: string) {
  const { collections, products } = await getCatalog();
  const product = products.find((p) => p.slug === slug);
  if (!product) return null;
  const collection = collections.find((c) => c.slug === product.collection) ?? null;
  const related = products.filter((p) => p.collection === product.collection && p.slug !== slug).slice(0, 4);
  return { product, collection, related };
}
