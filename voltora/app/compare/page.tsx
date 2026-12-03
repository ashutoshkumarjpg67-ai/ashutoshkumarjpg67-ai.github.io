"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Scale, ShoppingBag, X } from "lucide-react";
import type { Product } from "@/lib/types";
import { discountPercent, emiPerMonth, formatINR } from "@/lib/format";
import { useStore } from "@/components/providers";
import { ButtonLink, EmptyState, Skeleton, StarRating } from "@/components/ui";

export default function ComparePage() {
  const { compare, ready, toggleCompare, addToCart } = useStore();
  const [loaded, setLoaded] = useState<{ key: string; products: Product[] } | null>(null);
  const key = compare.join(",");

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

  const products = useMemo(
    () => (compare.length === 0 ? [] : loaded?.key === key ? loaded.products : null),
    [compare.length, loaded, key]
  );

  const specRows = useMemo(() => {
    const map = new Map<string, Map<string, string>>();
    for (const product of products ?? []) {
      for (const group of product.specs) {
        for (const row of group.rows) {
          const key = `${group.title} · ${row.label}`;
          if (!map.has(key)) map.set(key, new Map());
          map.get(key)!.set(product.slug, row.value);
        }
      }
    }
    return [...map.entries()];
  }, [products]);

  return (
    <div className="wrap py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-gold-600">Side by side</p>
          <h1 className="mt-1 font-display text-3xl font-semibold">Compare products</h1>
          <p className="mt-1 text-sm text-ink-500">Up to four products, every specification driven by the catalogue record.</p>
        </div>
        <Link href="/search" className="text-sm font-semibold text-volt-600 hover:text-volt-700">Add more products →</Link>
      </div>

      <div className="mt-6">
        {!ready || products === null ? (
          <Skeleton className="h-96" />
        ) : products.length === 0 ? (
          <EmptyState
            icon={<Scale className="size-6" />}
            title="No products to compare yet"
            description="Use the compare icon on any product card to build a comparison. You can compare up to four products at once."
            action={<ButtonLink href="/search">Browse products</ButtonLink>}
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr>
                  <th scope="col" className="sticky left-0 z-10 w-40 bg-white p-4 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                    Product
                  </th>
                  {products.map((product) => (
                    <th key={product.slug} scope="col" className="min-w-[220px] border-l border-line p-4 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-mist">
                          <Image src={product.image} alt={product.name} fill sizes="220px" className="object-cover" />
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleCompare(product.slug)}
                          aria-label={`Remove ${product.name}`}
                          className="rounded-full p-1 text-ink-400 hover:bg-mist hover:text-danger"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                      <Link href={`/p/${product.slug}`} className="mt-2 block text-sm font-semibold leading-snug hover:text-volt-600">
                        {product.name}
                      </Link>
                      <p className="mt-1 text-lg font-semibold">{formatINR(product.price)}</p>
                      <StarRating value={product.rating} count={product.reviewCount} />
                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        className="mt-2 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-ink-900 text-xs font-semibold text-white hover:bg-ink-800"
                      >
                        <ShoppingBag className="size-3.5" /> Add to cart
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <CompareRow label="Brand" values={products.map((p) => p.brand)} />
                <CompareRow label="Price" values={products.map((p) => formatINR(p.price))} />
                <CompareRow label="MRP" values={products.map((p) => formatINR(p.mrp))} />
                <CompareRow label="Discount" values={products.map((p) => `${discountPercent(p.price, p.mrp)}%`)} />
                <CompareRow label="Rating" values={products.map((p) => `${p.rating.toFixed(1)} / 5 (${p.reviewCount.toLocaleString("en-IN")})`)} />
                <CompareRow label="EMI from" values={products.map((p) => `${formatINR(emiPerMonth(p.price))}/mo`)} />
                <CompareRow label="Stock" values={products.map((p) => (p.stock > 0 ? `${p.stock} in stock` : "Out of stock"))} />
                <CompareRow label="Delivery" values={products.map((p) => `${p.deliveryDays} day${p.deliveryDays > 1 ? "s" : ""}`)} />
                <CompareRow label="Warranty" values={products.map((p) => p.warranty)} />
                <CompareRow label="Colours" values={products.map((p) => p.colors.map((c) => c.name).join(", "))} />
                {specRows.map(([label, row]) => (
                  <CompareRow key={label} label={label} values={products.map((p) => row.get(p.slug) ?? "—")} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function CompareRow({ label, values }: { label: string; values: string[] }) {
  return (
    <tr className="border-t border-line">
      <th scope="row" className="sticky left-0 z-10 bg-white p-4 text-[11px] font-medium text-ink-400">{label}</th>
      {values.map((value, index) => (
        <td key={index} className="border-l border-line p-4 align-top text-[12px] leading-5 text-ink-700">{value}</td>
      ))}
    </tr>
  );
}
