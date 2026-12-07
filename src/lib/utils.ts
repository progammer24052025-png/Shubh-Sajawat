import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Availability } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export function formatPrice(value?: number) {
  if (value === undefined || value === null || Number.isNaN(value) || value <= 0) return null;
  return inr.format(value);
}

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  retail: "Retail",
  wholesale: "Wholesale",
  both: "Retail & Wholesale",
};

export function sellsRetail(a: Availability) {
  return a === "retail" || a === "both";
}

export function sellsWholesale(a: Availability) {
  return a === "wholesale" || a === "both";
}

export function cleanDatabaseUrl(raw?: string | null): string | null {
  if (!raw) return null;
  let url = raw.trim().replace(/^["']|["']$/g, "");
  if (!url) return null;
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

export const DB_URL = cleanDatabaseUrl(process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL);
export const DB_ROOT = (process.env.NEXT_PUBLIC_FIREBASE_DB_ROOT || "shubh").replace(/[^a-zA-Z0-9_-]/g, "");
