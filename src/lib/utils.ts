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

/**
 * Accepts only a real Realtime Database address
 * (https://<name>.firebaseio.com or https://<name>.<region>.firebasedatabase.app).
 * Anything else — e.g. a Firebase console page link pasted by mistake — is rejected.
 */
export function cleanDatabaseUrl(raw?: string | null): string | null {
  if (!raw) return null;
  let url = raw.trim().replace(/^["']|["']$/g, "");
  if (!url) return null;
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  try {
    const { protocol, hostname, origin } = new URL(url);
    if (protocol !== "https:") return null;
    return /\.(firebaseio\.com|firebasedatabase\.app)$/i.test(hostname) ? origin : null;
  } catch {
    return null;
  }
}

/** The raw value, kept so the admin panel can explain what is wrong with it. */
export const DB_URL_RAW = (process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL || "").trim();
export const DB_URL = cleanDatabaseUrl(DB_URL_RAW);

/** Data root. Fixed to match the paths in firebase-rules.json. */
export const DB_ROOT = "shubh";
