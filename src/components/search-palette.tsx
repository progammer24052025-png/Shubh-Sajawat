"use client";

/* eslint-disable @next/next/no-img-element */
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Clock, CornerDownLeft, Search, X } from "lucide-react";
import { searchItems, type SearchItem } from "@/lib/search";
import { cn } from "@/lib/utils";

/** Fired after navigating, so a page that is already open can react to ?edit= / ?focus=. */
export const DEEP_LINK_EVENT = "shubh:deeplink";

/**
 * Search window shared by the website and the admin panel.
 * Loads its items once per opening, filters as you type, keyboard friendly.
 */
export function SearchPalette({
  open,
  onClose,
  load,
  placeholder,
  storageKey,
  suggestions = [],
}: {
  open: boolean;
  onClose: () => void;
  load: () => Promise<SearchItem[]>;
  placeholder: string;
  storageKey: string;
  /** Shown before the user types (quick links). */
  suggestions?: SearchItem[];
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    setItems(null);
    try {
      setRecent(JSON.parse(localStorage.getItem(storageKey) ?? "[]"));
    } catch {
      setRecent([]);
    }
    load().then(setItems, () => setItems([]));
    const t = setTimeout(() => input.current?.focus(), 30);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, load, storageKey]);

  const results = useMemo(() => (query.trim() ? searchItems(items ?? [], query) : suggestions), [items, query, suggestions]);

  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function remember(q: string) {
    const term = q.trim();
    if (!term) return;
    const next = [term, ...recent.filter((r) => r.toLowerCase() !== term.toLowerCase())].slice(0, 6);
    setRecent(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
  }

  function choose(item: SearchItem) {
    remember(query);
    onClose();
    if (item.action) return item.action();
    if (!item.href) return;
    if (/^https?:/.test(item.href)) {
      window.open(item.href, "_blank", "noopener,noreferrer");
      return;
    }
    router.push(item.href);
    // If that page is already open, tell it about the new ?edit= / ?focus=.
    setTimeout(() => window.dispatchEvent(new CustomEvent(DEEP_LINK_EVENT, { detail: item.href })), 120);
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  }

  if (!open) return null;

  let index = -1;
  const groups: { name: string; items: SearchItem[] }[] = [];
  for (const r of results) {
    const g = groups.find((x) => x.name === r.group);
    if (g) g.items.push(r);
    else groups.push({ name: r.group, items: [r] });
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-maroon-900/40 backdrop-blur-sm sm:p-4 sm:pt-[12vh]" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={onKey}
        className="flex h-dvh w-full flex-col overflow-hidden bg-cream-50 shadow-2xl sm:h-auto sm:max-h-[72vh] sm:max-w-2xl sm:rounded-3xl sm:border-2 sm:border-gold-300/60"
      >
        <div className="flex items-center gap-3 border-b border-gold-100 bg-white px-4 py-3">
          <Search className="h-5 w-5 shrink-0 text-gold-600" />
          <input
            ref={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="h-10 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-soft/70"
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={results[active] ? `sr-${active}` : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          <kbd className="hidden rounded-md border border-cream-200 bg-cream-100 px-1.5 py-0.5 text-[10px] font-semibold text-ink-soft sm:block">Esc</kbd>
          <button onClick={onClose} className="rounded-full p-2 text-ink-soft hover:bg-cream-100 sm:hidden" aria-label="Close search">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div ref={listRef} id="search-results" role="listbox" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
          {!query.trim() && recent.length > 0 && (
            <div className="px-2 pb-2 pt-1">
              <p className="px-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft">Recent</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {recent.map((r) => (
                  <button key={r} onClick={() => setQuery(r)} className="flex items-center gap-1.5 rounded-full border border-cream-200 bg-white px-3 py-1 text-sm text-ink hover:border-gold-300">
                    <Clock className="h-3.5 w-3.5 text-ink-soft" /> {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          {query.trim() && items === null && <p className="px-3 py-6 text-center text-sm text-ink-soft">Loading…</p>}
          {query.trim() && items !== null && results.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-ink-soft">
              Nothing found for <strong className="text-ink">“{query.trim()}”</strong>. Try another word.
            </p>
          )}

          {groups.map((g) => (
            <div key={g.name} className="mb-1">
              <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-saffron-600">{g.name}</p>
              {g.items.map((item) => {
                index += 1;
                const i = index;
                return (
                  <button
                    key={`${item.group}-${item.id}`}
                    id={`sr-${i}`}
                    data-index={i}
                    role="option"
                    aria-selected={i === active}
                    onMouseMove={() => setActive(i)}
                    onClick={() => choose(item)}
                    className={cn("flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left", i === active ? "bg-maroon-700 text-cream-50" : "text-ink hover:bg-white")}
                  >
                    {item.image ? (
                      <img src={item.image} alt="" className="h-10 w-10 shrink-0 rounded-lg bg-white object-cover" />
                    ) : (
                      <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", i === active ? "bg-white/15" : "bg-gold-50 text-gold-600")}>
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{item.title}</span>
                      {item.subtitle && <span className={cn("block truncate text-xs", i === active ? "text-cream-200" : "text-ink-soft")}>{item.subtitle}</span>}
                    </span>
                    {i === active && <CornerDownLeft className="hidden h-4 w-4 shrink-0 opacity-70 sm:block" />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="hidden items-center gap-4 border-t border-gold-100 bg-white px-4 py-2 text-[11px] text-ink-soft sm:flex">
          <span><kbd className="font-semibold">↑ ↓</kbd> move</span>
          <span><kbd className="font-semibold">Enter</kbd> open</span>
          <span><kbd className="font-semibold">Esc</kbd> close</span>
          <span className="ml-auto"><kbd className="font-semibold">Ctrl K</kbd> search anytime</span>
        </div>
      </div>
    </div>
  );
}

/** Opens search on Ctrl/⌘+K, or "/" when not typing in a field. */
export function useSearchShortcut(setOpen: (v: boolean) => void) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setOpen(true);
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);
}

/**
 * Lets a page react to a search link like ?edit=abc or ?focus=xyz,
 * both when it first opens and when search navigates while it's already open.
 */
export function useDeepLink(param: string, handler: (value: string) => void, ready = true) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;
  useEffect(() => {
    if (!ready) return;
    const run = () => {
      const url = new URL(window.location.href);
      const value = url.searchParams.get(param);
      if (!value) return;
      url.searchParams.delete(param);
      window.history.replaceState(window.history.state, "", url.pathname + (url.search || "") + url.hash);
      handlerRef.current(value);
    };
    run();
    window.addEventListener(DEEP_LINK_EVENT, run);
    return () => window.removeEventListener(DEEP_LINK_EVENT, run);
  }, [param, ready]);
}

/** Scrolls to an element and briefly highlights it. */
export function flashElement(id: string) {
  setTimeout(() => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.remove("search-flash");
    void el.offsetWidth;
    el.classList.add("search-flash");
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) el.focus({ preventScroll: true });
    setTimeout(() => el.classList.remove("search-flash"), 2400);
  }, 150);
}
