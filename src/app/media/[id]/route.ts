import { readMedia } from "@/lib/server/media";

/**
 * Serves an uploaded photo at /media/{id}.
 * A photo never changes once stored, so it is cached for a year by browsers and
 * by Vercel's CDN (s-maxage) — the database is read about once per photo.
 */
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const photo = await readMedia(id).catch(() => null);
  if (!photo) return new Response("Not found", { status: 404, headers: { "cache-control": "public, max-age=60, s-maxage=60" } });

  return new Response(new Uint8Array(photo.body), {
    headers: {
      "content-type": photo.type,
      "content-length": String(photo.body.length),
      "cache-control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "x-content-type-options": "nosniff",
      "x-robots-tag": "noindex",
    },
  });
}
