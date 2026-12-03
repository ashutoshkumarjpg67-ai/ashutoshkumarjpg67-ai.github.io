"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import type { Product } from "@/lib/types";
import { useStore } from "@/components/providers";
import { ProductCard } from "@/components/product-card";
import { SectionHeading, Skeleton } from "@/components/ui";

export function RecentlyViewed() {
  const { recent, ready } = useStore();
  const [loaded, setLoaded] = useState<{ key: string; items: Product[] } | null>(null);
  const key = recent.slice(0, 4).join(",");

  useEffect(() => {
    if (!ready || !key) return;
    let cancelled = false;
    fetch(`/api/products?slugs=${encodeURIComponent(key)}`)
      .then((res) => (res.ok ? res.json() : { products: [] }))
      .then((data) => {
        if (!cancelled) setLoaded({ key, items: data.products ?? [] });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [key, ready]);

  const items = loaded?.key === key ? loaded.items : null;

  if (!ready || (recent.length > 0 && items === null)) {
    return (
      <section className="wrap py-10">
        <Skeleton className="h-6 w-48" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-80" />
          ))}
        </div>
      </section>
    );
  }

  if (!items || items.length === 0) return null;

  return (
    <section className="wrap py-12" aria-labelledby="recently-viewed-heading">
      <SectionHeading
        eyebrow="Pick up where you left off"
        title="Recently viewed"
        description="Stored on this device only — no account needed."
        href="/search"
        linkLabel="Browse everything"
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-ink-400">
        <Eye className="size-3.5" /> {items.length} of your last {recent.length} viewed products
      </p>
    </section>
  );
}
