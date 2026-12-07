import { DB_ROOT, DB_URL } from "@/lib/utils";

// Serves photos uploaded from the admin panel (stored as compressed WebP in the
// Realtime Database). Each id is unique, so responses are cached forever.

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!DB_URL || !/^[A-Za-z0-9_-]{1,40}$/.test(id)) return new Response("Not found", { status: 404 });

  const res = await fetch(`${DB_URL}/${DB_ROOT}/media/${id}/data.json`, { next: { revalidate: 86400 } });
  if (!res.ok) return new Response("Not found", { status: 404 });
  const dataUrl = (await res.json()) as string | null;
  const match = typeof dataUrl === "string" ? dataUrl.match(/^data:(image\/(?:webp|jpeg|png|gif|avif));base64,(.+)$/) : null;
  if (!match) return new Response("Not found", { status: 404 });

  return new Response(Buffer.from(match[2], "base64"), {
    headers: {
      "Content-Type": match[1],
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
