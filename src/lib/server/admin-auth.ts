import "server-only";
import { DB_ROOT, DB_URL } from "@/lib/utils";

function uidFromToken(token: string): string | null {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    return typeof payload.user_id === "string" ? payload.user_id : typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

/**
 * Returns the caller's uid if the request carries a valid Firebase ID token of an admin.
 * Firebase itself checks the token: reading /admins/{uid} with ?auth=<token> only
 * succeeds for a valid, unexpired token whose user is allowed to read it.
 */
export async function adminFromRequest(req: Request): Promise<string | null> {
  if (!DB_URL) return null;
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const uid = token ? uidFromToken(token) : null;
  if (!uid || !/^[A-Za-z0-9]{6,128}$/.test(uid)) return null;
  const res = await fetch(`${DB_URL}/${DB_ROOT}/admins/${uid}.json?auth=${encodeURIComponent(token)}`, { cache: "no-store" });
  if (!res.ok) return null;
  return (await res.json()) === true ? uid : null;
}

/** Rejects requests posted from other websites. */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(req.url).host || new URL(origin).host === req.headers.get("x-forwarded-host");
  } catch {
    return false;
  }
}
