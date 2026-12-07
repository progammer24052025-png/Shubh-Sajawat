import "server-only";
import { DB_ROOT, DB_URL } from "@/lib/utils";

/**
 * Server-side Realtime Database writes (same approach as Rudraksh Collection).
 *
 * Uses the service-account key in `FIREBASE_SERVICE_ACCOUNT` (Vercel env, never sent
 * to browsers) to mint a short-lived Google OAuth token, then writes through the
 * RTDB REST API. Server writes bypass the database rules, so the rules can block
 * everyone else from writing photos.
 */

type ServiceAccount = { client_email: string; private_key: string; project_id?: string };

function readServiceAccount(): ServiceAccount | null {
  const raw = (process.env.FIREBASE_SERVICE_ACCOUNT ?? "").trim();
  if (!raw) return null;
  try {
    const text = raw.startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf-8");
    const parsed = JSON.parse(text) as ServiceAccount;
    return parsed.client_email && parsed.private_key ? parsed : null;
  } catch {
    console.error("FIREBASE_SERVICE_ACCOUNT is not valid JSON — photo uploads are disabled.");
    return null;
  }
}

export const photoStorageReady = (): boolean => Boolean(DB_URL) && readServiceAccount() !== null;

const base64Url = (input: ArrayBuffer | string) =>
  Buffer.from(typeof input === "string" ? Buffer.from(input) : new Uint8Array(input)).toString("base64url");

const SCOPE = "https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email";
let cached: { token: string; expiresAt: number } | null = null;

async function accessToken(account: ServiceAccount): Promise<string> {
  if (cached && cached.expiresAt > Date.now() + 60_000) return cached.token;

  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${base64Url(
    JSON.stringify({ iss: account.client_email, scope: SCOPE, aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }),
  )}`;
  const der = account.private_key
    .replace(/\\n/g, "\n")
    .replace("-----BEGIN PRIVATE KEY-----", "")
    .replace("-----END PRIVATE KEY-----", "")
    .replace(/\s+/g, "");
  const key = await crypto.subtle.importKey("pkcs8", Buffer.from(der, "base64"), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned));

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${base64Url(signature)}` }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Google token exchange failed (${res.status}): ${(await res.text()).slice(0, 200)}`);
  const payload = (await res.json()) as { access_token: string; expires_in?: number };
  cached = { token: payload.access_token, expiresAt: Date.now() + (payload.expires_in ?? 3600) * 1000 };
  return payload.access_token;
}

async function call(method: "PUT" | "DELETE", path: string, body?: unknown) {
  const account = readServiceAccount();
  if (!account || !DB_URL) throw new Error("FIREBASE_SERVICE_ACCOUNT is not configured");
  const token = await accessToken(account);
  const res = await fetch(`${DB_URL}/${DB_ROOT}/${path}.json`, {
    method,
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Database ${method} failed (${res.status}): ${(await res.text()).slice(0, 200)}`);
}

export const adminSet = (path: string, value: unknown) => call("PUT", path, value);
export const adminDelete = (path: string) => call("DELETE", path);
