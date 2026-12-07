"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import type { Collection, Product } from "@/lib/types";
import { cn, sellsRetail, sellsWholesale } from "@/lib/utils";
import { GROUPS } from "@/lib/config";
import { ProductCard } from "./product-card";

type Mode = "all" | "retail" | "wholesale";

type Props = { products: Product[]; collections: Collection[] };

/** Reads ?q=&c=&for= from the URL. Wrap in <Suspense fallback={<CatalogueBrowserStatic … />}>. */
export function CatalogueBrowser(props: Props) {
  const params = useSearchParams();
  return <Browser {...props} initial={{ q: params.get("q") ?? "", c: params.get("c") ?? "all", for: (params.get("for") as Mode) || "all" }} />;
}

/** Same UI with no filters applied — rendered into the static HTML. */
export function CatalogueBrowserStatic(props: Props) {
  return <Browser {...props} initial={{ q: "", c: "all", for: "all" }} />;
}

function Browser({ products, collections, initial }: Props & { initial: { q: string; c: string; for: Mode } }) {
  const router = useRouter();
  const [q, setQ] = useState(initial.q);
  const [cat, setCat] = useState(initial.c);
  const [mode, setMode] = useState<Mode>(initial.for);
  const bySlug = useMemo(() => new Map(collections.map((c) => [c.slug, c])), [collections]);

  function sync(next: { q?: string; c?: string; for?: Mode }) {
    const sp = new URLSearchParams();
    const nq = next.q ?? q;
    const nc = next.c ?? cat;
    const nm = next.for ?? mode;
    if (nq.trim()) sp.set("q", nq.trim());
    if (nc !== "all") sp.set("c", nc);
    if (nm !== "all") sp.set("for", nm);
    router.replace(`/products${sp.size ? `?${sp}` : ""}`, { scroll: false });
  }

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return products.filter((p) => {
      if (cat !== "all" && p.collection !== cat) return false;
      if (mode === "retail" && !sellsRetail(p.availability)) return false;
      if (mode === "wholesale" && !sellsWholesale(p.availability)) return false;
      if (!term) return true;
      const c = bySlug.get(p.collection);
      return [p.name, p.description, c?.name ?? "", ...(p.tags ?? [])].join(" ").toLowerCase().includes(term);
    });
  }, [products, q, cat, mode, bySlug]);

  return (
    <div>
      <div className="mb-6 rounded-2xl border border-gold-100 bg-white p-3 sm:p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search products</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                sync({ q: e.target.value });
              }}
              placeholder="Search torans, rangoli, diyas…"
              className="field rounded-full pl-10"
              type="search"
            />
          </label>
          <select
            value={cat}
            onChange={(e) => {
              setCat(e.target.value);
              sync({ c: e.target.value });
            }}
            className="field rounded-full md:w-60"
            aria-label="Category"
          >
            <option value="all">All categories</option>
            {GROUPS.map((g) => (
              <optgroup key={g.id} label={g.name}>
                {collections
                  .filter((c) => c.group === g.id)
                  .map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
          <div className="inline-flex shrink-0 rounded-full border border-cream-200 bg-white p-1" role="radiogroup" aria-label="Buying for">
            {(["all", "retail", "wholesale"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                onClick={() => {
                  setMode(m);
                  sync({ for: m });
                }}
                className={cn("rounded-full px-3.5 py-1.5 text-sm font-semibold capitalize", mode === m ? "bg-maroon-700 text-white" : "text-ink-soft hover:text-maroon-700")}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="mb-4 text-sm text-ink-soft">
        {filtered.length} {filtered.length === 1 ? "item" : "items"}
        {(q || cat !== "all" || mode !== "all") && (
          <button
            type="button"
            className="ml-3 inline-flex items-center gap-1 font-semibold text-maroon-700"
            onClick={() => {
              setQ("");
              setCat("all");
              setMode("all");
              router.replace("/products", { scroll: false });
            }}
          >
            <X className="h-3.5 w-3.5" /> Clear filters
          </button>
        )}
      </p>

      <h2 className="sr-only">Products</h2>
      {filtered.length ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} collection={bySlug.get(p.collection)} />
          ))}
        </div>
      ) : (
        <div className="card p-10 text-center">
          <p className="text-lg font-semibold text-maroon-900">Nothing matches that search</p>
          <p className="mt-2 text-sm text-ink-soft">We probably have it in the shop — ask us on WhatsApp.</p>
        </div>
      )}
    </div>
  );
}
