"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertTriangle, Image as ImageIcon, Inbox, Layers, Package, Sparkles } from "lucide-react";
import { AdminTitle } from "@/components/admin/admin-shell";
import { flashElement, useDeepLink } from "@/components/search-palette";
import { DEFAULT_SETTINGS } from "@/lib/config";
import { clean, patchNode, photoStorageStatus, readNode, refreshSite } from "@/lib/firebase";
import { SEED_COLLECTIONS, SEED_PACKAGES, SEED_PRODUCTS } from "@/lib/seed";

type Counts = { products: number; collections: number; gallery: number; enquiries: number; enquiriesWeek: number };

export default function AdminDashboard() {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [msg, setMsg] = useState("");
  const [photosReady, setPhotosReady] = useState<boolean | null>(null);
  useDeepLink("focus", (id) => flashElement(id));

  useEffect(() => {
    photoStorageStatus().then(setPhotosReady);
  }, []);

  async function load() {
    const [p, c, g, e] = await Promise.all([
      readNode<Record<string, unknown>>("products"),
      readNode<Record<string, unknown>>("collections"),
      readNode<Record<string, unknown>>("gallery"),
      readNode<Record<string, { createdAt?: number }>>("enquiries"),
    ]);
    const weekAgo = Date.now() - 7 * 864e5;
    setCounts({
      products: Object.keys(p ?? {}).length,
      collections: Object.keys(c ?? {}).length,
      gallery: Object.keys(g ?? {}).length,
      enquiries: Object.keys(e ?? {}).length,
      enquiriesWeek: Object.values(e ?? {}).filter((x) => (x.createdAt ?? 0) > weekAgo).length,
    });
  }

  useEffect(() => {
    void load();
  }, []);

  async function seed() {
    if (!confirm("Load the starter catalogue (13 collections, 36 products, 3 event packages) into Firebase? Existing items with the same names are overwritten.")) return;
    setSeeding(true);
    setMsg("");
    try {
      const now = Date.now();
      const updates: Record<string, unknown> = {};
      SEED_COLLECTIONS.forEach((c) => (updates[`collections/${c.slug}`] = c));
      SEED_PRODUCTS.forEach((p, i) => (updates[`products/${p.id}`] = { ...p, createdAt: now - i * 1000 }));
      SEED_PACKAGES.forEach((p) => (updates[`packages/${p.id}`] = p));
      const settings = await readNode("settings");
      if (!settings) updates.settings = DEFAULT_SETTINGS;
      await patchNode("", clean(updates));
      await refreshSite();
      setMsg("Starter catalogue loaded. Now replace the placeholder items with real photos and prices.");
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not load the starter catalogue.");
    } finally {
      setSeeding(false);
    }
  }

  const cards = [
    { href: "/admin/products", label: "Products", value: counts?.products, icon: Package },
    { href: "/admin/collections", label: "Collections", value: counts?.collections, icon: Layers },
    { href: "/admin/gallery", label: "Gallery photos", value: counts?.gallery, icon: ImageIcon },
    { href: "/admin/enquiries", label: "Enquiries (7 days)", value: counts?.enquiriesWeek, icon: Inbox },
  ];

  return (
    <>
      <AdminTitle title="Dashboard" subtitle="Manage the catalogue, photos and store details shown on the website." />
      {photosReady === false && (
        <div className="mb-6 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            <strong>Photo uploads aren&apos;t set up yet.</strong> In Firebase open Project settings → Service accounts → Generate new private key, paste the whole
            file into Vercel as <code>FIREBASE_SERVICE_ACCOUNT</code>, then redeploy. Everything else works meanwhile.
          </p>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(({ href, label, value, icon: Icon }) => (
          <Link key={href} href={href} className="card p-5 hover:border-gold-300">
            <Icon className="h-5 w-5 text-saffron-500" />
            <p className="mt-3 text-3xl font-semibold text-maroon-900">{value ?? "…"}</p>
            <p className="text-sm text-ink-soft">{label}</p>
          </Link>
        ))}
      </div>

      {counts && counts.products === 0 && (
        <div className="card mt-6 flex flex-col gap-4 border-saffron-300 bg-saffron-50 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-semibold text-maroon-900"><Sparkles className="h-5 w-5 text-saffron-500" /> Start with the starter catalogue</h2>
            <p className="mt-1 text-sm text-ink-soft">The website currently shows built-in sample items. Load them into Firebase so you can edit them, add photos and set prices.</p>
          </div>
          <button id="seed-catalogue" onClick={seed} disabled={seeding} className="btn btn-primary shrink-0 disabled:opacity-60">
            {seeding ? "Loading…" : "Load starter catalogue"}
          </button>
        </div>
      )}
      {msg && <p className="mt-4 rounded-xl bg-teal-50 p-3 text-sm text-teal-600">{msg}</p>}

      <div className="card mt-6 p-6">
        <h2 className="text-xl font-semibold text-maroon-900">Quick tips</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
          <li>Square photos (1:1) look best on product cards. The first photo is used as the main image.</li>
          <li>Leave the price empty to show “Price on enquiry”.</li>
          <li>Changes appear on the website within a minute.</li>
          <li>Change the home-page banner and announcement for each festival in Settings.</li>
        </ul>
      </div>
    </>
  );
}
