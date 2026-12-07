import { adminFromRequest, isSameOrigin } from "@/lib/server/admin-auth";
import { storeMedia } from "@/lib/server/media";
import { photoStorageReady } from "@/lib/server/rtdb-admin";

/**
 * Admin photo upload.
 *   GET  → { ready } — whether photo storage is set up (for the dashboard)
 *   POST { data: base64, name? } → { ok, url: "/media/…" }
 * Photos are compressed to WebP in the browser first; this route checks the
 * caller is an admin and that the bytes really are an image, then stores it.
 */
export const dynamic = "force-dynamic";

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "cache-control": "no-store" } });

export async function GET(req: Request) {
  if (!(await adminFromRequest(req))) return json({ ok: false }, 401);
  return json({ ok: true, ready: photoStorageReady() });
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return json({ ok: false, error: "Not allowed." }, 403);
  if (!(await adminFromRequest(req))) return json({ ok: false, error: "Please sign in to admin again." }, 401);
  if (!photoStorageReady()) {
    return json({ ok: false, error: "Photo storage isn't set up yet: add FIREBASE_SERVICE_ACCOUNT in Vercel (see README), then redeploy." }, 503);
  }

  const body = (await req.json().catch(() => null)) as { data?: unknown; name?: unknown } | null;
  if (typeof body?.data !== "string") return json({ ok: false, error: "No photo received." }, 400);
  try {
    const result = await storeMedia(body.data, typeof body.name === "string" ? body.name : undefined);
    return json(result, result.ok ? 200 : 400);
  } catch (error) {
    console.error("Photo upload failed:", error);
    return json({ ok: false, error: "The photo couldn't be saved. Please try again." }, 500);
  }
}
