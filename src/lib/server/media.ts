import "server-only";
import { randomBytes } from "node:crypto";
import { DB_ROOT, DB_URL } from "@/lib/utils";
import { adminSet } from "./rtdb-admin";

/**
 * Photo storage (same design as Rudraksh Collection).
 *
 * Each photo is stored once under shubh/media/{id} and served at /media/{id}
 * with a year-long browser + Vercel CDN cache, so the database is read about
 * once per photo. Catalogue records hold only the short /media/{id} address.
 */

export const MAX_MEDIA_BYTES = 1_500_000;
const TYPES = ["image/webp", "image/jpeg", "image/png", "image/gif"] as const;
export const MEDIA_ID = /^[A-Za-z0-9_-]{16,40}$/;

export type MediaRecord = { type?: string; data: string; bytes?: number; name?: string; createdAt?: number };

/** The image type the bytes really are (ignores what the browser claimed). */
function sniff(bytes: Buffer): (typeof TYPES)[number] | null {
  if (bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (bytes.subarray(0, 4).toString("ascii") === "GIF8") return "image/gif";
  return null;
}

export async function storeMedia(base64: string, name?: string): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const bytes = Buffer.from(base64, "base64");
  if (!bytes.length) return { ok: false, error: "That image is empty." };
  if (bytes.length > MAX_MEDIA_BYTES) return { ok: false, error: "That image is too large, even after compression. Try a smaller photo." };
  const type = sniff(bytes);
  if (!type) return { ok: false, error: "That file isn't a photo (WebP, JPEG, PNG or GIF)." };

  const id = randomBytes(15).toString("base64url");
  const record: MediaRecord = { type, data: bytes.toString("base64"), bytes: bytes.length, createdAt: Date.now(), ...(name ? { name: name.slice(0, 120) } : {}) };
  await adminSet(`media/${id}`, record);
  return { ok: true, url: `/media/${id}` };
}

/** Reads one photo. Single photos are publicly readable, so no key is needed. */
export async function readMedia(id: string): Promise<{ type: string; body: Buffer } | null> {
  if (!DB_URL || !MEDIA_ID.test(id)) return null;
  const res = await fetch(`${DB_URL}/${DB_ROOT}/media/${id}.json`, { cache: "no-store" });
  if (!res.ok) return null;
  const record = (await res.json()) as MediaRecord | null;
  if (!record?.data) return null;

  // Older uploads stored a full data: URL.
  const legacy = record.data.match(/^data:(image\/[a-z+.-]+);base64,(.+)$/i);
  const body = Buffer.from(legacy ? legacy[2] : record.data, "base64");
  const type = sniff(body);
  return type ? { type, body } : null;
}
