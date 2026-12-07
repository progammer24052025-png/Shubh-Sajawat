import { revalidatePath } from "next/cache";
import { DB_ROOT, DB_URL } from "@/lib/utils";

export const dynamic = "force-dynamic";

function uidFromToken(token: string): string | null {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    return typeof payload.user_id === "string" ? payload.user_id : typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

/**
 * Called by the admin panel after a change. The Firebase ID token is checked by
 * Firebase itself: reading /admins/{uid} with ?auth=<token> only succeeds for a
 * valid, unexpired token whose user is an admin.
 */
export async function POST(req: Request) {
  if (!DB_URL) return Response.json({ ok: false, error: "Firebase not configured" }, { status: 400 });
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const uid = token ? uidFromToken(token) : null;
  if (!uid || !/^[A-Za-z0-9]{6,128}$/.test(uid)) return Response.json({ ok: false }, { status: 401 });

  const res = await fetch(`${DB_URL}/${DB_ROOT}/admins/${uid}.json?auth=${encodeURIComponent(token)}`, { cache: "no-store" });
  if (!res.ok || (await res.json()) !== true) return Response.json({ ok: false }, { status: 403 });

  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}
