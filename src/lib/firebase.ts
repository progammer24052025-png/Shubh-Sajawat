"use client";

// Firebase for the admin panel (browser only).
// Auth: email/password staff accounts. Data: Realtime Database under /{DB_ROOT}.

import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, type Auth, type User } from "firebase/auth";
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

/** Sends Firebase's password-reset email (free). */
export async function resetPassword(email: string) {
  return sendPasswordResetEmail(ensure().auth, email.trim());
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

/** Shrinks a photo in the browser to WebP (longest side 1600px). */
async function compressToWebp(file: File, maxSide = 1600): Promise<Blob> {
  let source: (CanvasImageSource & { width: number; height: number; close?: () => void }) | null = null;
  try {
    source = await createImageBitmap(file);
  } catch {
    // Some browsers can't decode every format into a bitmap; an <img> can.
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      source = img;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  const scale = Math.min(1, maxSide / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't prepare photos.");
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  source.close?.();
  for (let quality = 0.82; ; quality -= 0.1) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
    if (!blob) throw new Error("Couldn't compress this photo.");
    if (blob.size <= 900_000 || quality < 0.5) return blob;
  }
}

async function toBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

async function authHeader(): Promise<Record<string, string>> {
  const token = await ensure().auth.currentUser?.getIdToken();
  if (!token) throw new Error("Please sign in to admin again.");
  return { authorization: `Bearer ${token}` };
}

/**
 * Uploads a photo: compressed to WebP in the browser, then stored by the server
 * (same as Rudraksh Collection). Returns the permanent address /media/{id},
 * which every visitor sees and Vercel's CDN caches for a year.
 */
export async function uploadImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file.");
  const blob = await compressToWebp(file);
  const res = await fetch("/api/admin/media", {
    method: "POST",
    headers: { "content-type": "application/json", ...(await authHeader()) },
    body: JSON.stringify({ data: await toBase64(blob), name: file.name }),
  });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; url?: string; error?: string };
  if (!res.ok || !data.ok || !data.url) throw new Error(data.error || "The photo couldn't be uploaded.");
  return data.url;
}

/** Whether the server is set up to store photos (FIREBASE_SERVICE_ACCOUNT). */
export async function photoStorageStatus(): Promise<boolean | null> {
  try {
    const res = await fetch("/api/admin/media", { headers: await authHeader(), cache: "no-store" });
    const data = (await res.json()) as { ready?: boolean };
    return res.ok ? Boolean(data.ready) : null;
  } catch {
    return null;
  }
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
