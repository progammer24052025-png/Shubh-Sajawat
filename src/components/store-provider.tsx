"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { EnquiryItem, StoreSettings } from "@/lib/types";

const STORAGE_KEY = "shubh-enquiry-v1";

interface StoreContextValue {
  settings: StoreSettings;
  items: EnquiryItem[];
  count: number;
  add: (item: EnquiryItem) => void;
  setQty: (slug: string, qty: number) => void;
  setMode: (slug: string, mode: EnquiryItem["mode"]) => void;
  remove: (slug: string) => void;
  clear: () => void;
  toast: string | null;
  notify: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ settings, children }: { settings: StoreSettings; children: React.ReactNode }) {
  const [items, setItems] = useState<EnquiryItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // storage blocked — the list simply starts empty
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, loaded]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const add = useCallback((item: EnquiryItem) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.slug === item.slug);
      if (existing) return prev.map((i) => (i.slug === item.slug ? { ...i, qty: i.qty + item.qty, mode: item.mode } : i));
      return [...prev, item];
    });
    setToast(`Added “${item.name}” to your enquiry list`);
  }, []);

  const setQty = useCallback((slug: string, qty: number) => {
    setItems((prev) => prev.map((i) => (i.slug === slug ? { ...i, qty: Math.max(1, Math.min(9999, Math.round(qty) || 1)) } : i)));
  }, []);

  const setMode = useCallback((slug: string, mode: EnquiryItem["mode"]) => {
    setItems((prev) => prev.map((i) => (i.slug === slug ? { ...i, mode } : i)));
  }, []);

  const remove = useCallback((slug: string) => setItems((prev) => prev.filter((i) => i.slug !== slug)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<StoreContextValue>(
    () => ({
      settings,
      items,
      count: items.reduce((n, i) => n + i.qty, 0),
      add,
      setQty,
      setMode,
      remove,
      clear,
      toast,
      notify: setToast,
    }),
    [settings, items, add, setQty, setMode, remove, clear, toast],
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4">
        {toast && (
          <div className="pointer-events-auto rounded-full bg-maroon-900 px-5 py-2.5 text-sm font-medium text-cream-50 shadow-lg animate-rise">
            {toast}
          </div>
        )}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
