"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Loader2, Search, TrendingUp, X } from "lucide-react";
import { formatINR } from "@/lib/format";
import { cn } from "@/components/ui";
import { useLocalJson, writeLocal } from "@/lib/local-store";

type Suggestion = {
  products: { slug: string; name: string; brand: string; image: string; price: number }[];
  categories: { name: string; href: string }[];
};

const POPULAR = ["iPhone 16 Pro", "Gaming laptop", "Noise cancelling", "Smart TV", "Power bank"];
const RECENT_KEY = "voltora.recent-searches";
const EMPTY_RECENT: string[] = [];

export function SearchBox({ className, autoFocus = false }: { className?: string; autoFocus?: boolean }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [resultQuery, setResultQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion>({ products: [], categories: [] });
  const recent = useLocalJson<string[]>(RECENT_KEY, EMPTY_RECENT);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: controller.signal });
        if (res.ok) {
          setSuggestions(await res.json());
          setResultQuery(term);
        }
      } catch {
        // Aborted or offline — keep the previous suggestions.
      }
    }, 220);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query]);

  const loading = query.trim().length >= 2 && resultQuery !== query.trim();

  const remember = (term: string) => {
    writeLocal<string[]>(RECENT_KEY, (current) =>
      [term, ...current.filter((r) => r.toLowerCase() !== term.toLowerCase())].slice(0, 5)
    );
  };

  const submit = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    remember(clean);
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(clean)}`);
  };

  return (
    <div ref={boxRef} className={cn("relative", className)}>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          submit(query);
        }}
        className="relative"
      >
        <label htmlFor="site-search" className="sr-only">
          Search products
        </label>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
        <input
          id="site-search"
          autoFocus={autoFocus}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
          placeholder="Search for phones, laptops, audio and more"
          autoComplete="off"
          className="h-11 w-full rounded-full border border-line bg-mist/70 pl-11 pr-24 text-sm text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-volt-500 focus:bg-white focus:ring-4 focus:ring-volt-500/10"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-[86px] top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-400 hover:text-ink-900"
          >
            <X className="size-4" />
          </button>
        ) : null}
        <button
          type="submit"
          className="absolute right-1.5 top-1/2 flex h-8 -translate-y-1/2 items-center gap-1 rounded-full bg-ink-900 px-3.5 text-xs font-semibold text-white transition hover:bg-ink-800"
        >
          Search
        </button>
      </form>

      {open && (
        <div className="absolute inset-x-0 top-12 z-50 max-h-[70vh] overflow-auto rounded-2xl border border-line bg-white p-3 shadow-panel">
          {query.trim().length < 2 ? (
            <div className="space-y-4 p-1">
              {recent.length > 0 && (
                <div>
                  <p className="eyebrow mb-2 flex items-center gap-1.5 text-ink-400">
                    <Clock className="size-3" /> Recent
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {recent.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => submit(term)}
                        className="rounded-full border border-line px-3 py-1.5 text-xs text-ink-600 transition hover:border-ink-900 hover:text-ink-900"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <p className="eyebrow mb-2 flex items-center gap-1.5 text-ink-400">
                  <TrendingUp className="size-3" /> Trending searches
                </p>
                <div className="flex flex-wrap gap-2">
                  {POPULAR.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => submit(term)}
                      className="rounded-full bg-mist px-3 py-1.5 text-xs font-medium text-ink-700 transition hover:bg-line"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : loading ? (
            <p className="flex items-center gap-2 px-2 py-4 text-sm text-ink-400">
              <Loader2 className="size-4 animate-spin" /> Searching the catalogue…
            </p>
          ) : suggestions.products.length === 0 && suggestions.categories.length === 0 ? (
            <div className="px-2 py-5">
              <p className="text-sm font-medium text-ink-900">No matches for “{query}”.</p>
              <p className="mt-1 text-xs text-ink-400">Try a brand, a category or a budget such as “phone under 20000”.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {suggestions.categories.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.categories.map((cat) => (
                    <Link
                      key={cat.href}
                      href={cat.href}
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1 rounded-full bg-volt-50 px-3 py-1.5 text-xs font-semibold text-volt-700"
                    >
                      {cat.name} <ArrowRight className="size-3" />
                    </Link>
                  ))}
                </div>
              )}
              <ul className="divide-y divide-line">
                {suggestions.products.map((product) => (
                  <li key={product.slug}>
                    <Link
                      href={`/p/${product.slug}`}
                      onClick={() => {
                        remember(query);
                        setOpen(false);
                      }}
                      className="flex items-center gap-3 rounded-lg px-2 py-2 transition hover:bg-mist"
                    >
                      <span className="relative size-11 overflow-hidden rounded-md bg-mist">
                        <Image src={product.image} alt="" fill sizes="44px" className="object-cover" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-400">{product.brand}</span>
                        <span className="block truncate text-sm font-medium text-ink-900">{product.name}</span>
                      </span>
                      <span className="text-sm font-semibold text-ink-900">{formatINR(product.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => submit(query)}
                className="flex w-full items-center justify-between rounded-lg bg-ink-900 px-4 py-2.5 text-xs font-semibold text-white"
              >
                See all results for “{query}” <ArrowRight className="size-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
