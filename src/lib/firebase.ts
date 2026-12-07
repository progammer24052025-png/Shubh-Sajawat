"use client";

// Firebase for the admin panel (browser only).
// Auth: email/password staff accounts. Data: Realtime Database under /{DB_ROOT}.

import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, type Auth, type User } from "firebase/auth";
import { get, getDatabase, push, ref, remove, set, update, type Database } from "firebase/database";
import { DB_ROOT, DB_URL, DB_URL_RAW } from "./utils";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  databaseURL: DB_URL ?? undefined,
};

export const firebaseReady = Boolean(config.apiKey && config.databaseURL && config.projectId);

/** Set when a database URL was given but is not a valid Realtime Database address. */
export const databaseUrlProblem = DB_URL_RAW && !DB_URL ? DB_URL_RAW : null;

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Database | null = null;

function ensure() {
  if (!firebaseReady) throw new Error("Firebase is not configured. Add the NEXT_PUBLIC_FIREBASE_* variables.");
  if (!app) {
    app = getApps().length ? getApp() : initializeApp(config);
    auth = getAuth(app);
    db = getDatabase(app);
  }
  return { app: app!, auth: auth!, db: db! };
}

const path = (p: string) => (p ? `${DB_ROOT}/${p}` : DB_ROOT);

export function onAuth(cb: (user: User | null) => void) {
  if (!firebaseReady) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(ensure().auth, cb);
}

export async function login(email: string, password: string) {
  return signInWithEmailAndPassword(ensure().auth, email.trim(), password);
}

export async function logout() {
  return signOut(ensure().auth);
}

export type AdminCheck = "admin" | "not-admin" | "unreachable";

/**
 * Checks /admins/{uid}. Never hangs: if the database does not answer within
 * 12 seconds (wrong database URL, blocked network) it reports "unreachable".
 */
export async function checkAdmin(uid: string): Promise<AdminCheck> {
  const timeout = new Promise<AdminCheck>((resolve) => setTimeout(() => resolve("unreachable"), 12_000));
  const lookup = get(ref(ensure().db, path(`admins/${uid}`)))
    .then((snap): AdminCheck => (snap.val() === true ? "admin" : "not-admin"))
    .catch((): AdminCheck => "not-admin");
  return Promise.race([lookup, timeout]);
}

export async function readNode<T>(p: string): Promise<T | null> {
  const snap = await get(ref(ensure().db, path(p)));
  return (snap.val() as T) ?? null;
}

export async function writeNode(p: string, value: unknown) {
  await set(ref(ensure().db, path(p)), value);
}

export async function patchNode(p: string, value: Record<string, unknown>) {
  await update(ref(ensure().db, path(p)), value);
}

export async function deleteNode(p: string) {
  await remove(ref(ensure().db, path(p)));
}

export function newId(p: string) {
  return push(ref(ensure().db, path(p))).key!;
}

/** Removes undefined values (Realtime Database rejects them). */
export function clean<T extends object>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Shrinks a photo in the browser (WebP, longest side 1400px) and stores it in the
 * database under /media. Returns the public URL (/media/{id}) to save on a product.
 * Keeps the free Firebase plan sufficient — no Cloud Storage needed.
 */
export async function uploadImage(file: File, maxSide = 1400): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not process the image.");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  let quality = 0.82;
  let data = canvas.toDataURL("image/webp", quality);
  // Keep each photo under ~450 KB of base64.
  while (data.length > 600_000 && quality > 0.45) {
    quality -= 0.1;
    data = canvas.toDataURL("image/webp", quality);
  }
  const id = newId("media");
  await writeNode(`media/${id}`, { data, createdAt: Date.now() });
  return `/media/${id}`;
}

/** Asks the server to refresh cached pages so changes appear immediately. */
export async function refreshSite() {
  try {
    const user = ensure().auth.currentUser;
    if (!user) return;
    const token = await user.getIdToken();
    await fetch("/api/revalidate", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
  } catch {
    // Pages still refresh on their own within a minute.
  }
}
