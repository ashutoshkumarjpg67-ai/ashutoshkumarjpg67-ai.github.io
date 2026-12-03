"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import type { Product } from "@/lib/types";
import { useStore } from "@/components/providers";
import { ProductCard } from "@/components/product-card";
import { ButtonLink, EmptyState, Skeleton } from "@/components/ui";

export default function WishlistPage() {
  const { wishlist, ready } = useStore();
  const [loaded, setLoaded] = useState<{ key: string; products: Product[] } | null>(null);
  const key = wishlist.join(",");

  useEffect(() => {
    if (!ready || !key) return;
    let cancelled = false;
    fetch(`/api/products?slugs=${encodeURIComponent(key)}`)
      .then((res) => (res.ok ? res.json() : { products: [] }))
      .then((data) => {
        if (!cancelled) setLoaded({ key, products: data.products ?? [] });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [key, ready]);

  const products = wishlist.length === 0 ? [] : loaded?.key === key ? loaded.products : null;

  return (
    <div className="wrap py-10">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-gold-600">Saved for later</p>
          <h1 className="mt-1 font-display text-3xl font-semibold">Your wishlist</h1>
          <p className="mt-1 text-sm text-ink-500">
            {ready ? `${wishlist.length} product${wishlist.length === 1 ? "" : "s"} saved on this device.` : "Loading…"}
          </p>
        </div>
      </div>

      <div className="mt-6">
        {!ready || products === null ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-80" />)}
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            icon={<Heart className="size-6" />}
            title="Nothing saved yet"
            description="Tap the heart on any product card to keep it here. Wishlist items get price-drop alerts when you opt in."
            action={<ButtonLink href="/search">Find something worth saving</ButtonLink>}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
