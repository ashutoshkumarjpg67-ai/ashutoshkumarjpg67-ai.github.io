"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check, Heart, Plus, Scale, ShoppingBag, Truck, X } from "lucide-react";
import type { Product } from "@/lib/types";
import { discountPercent, formatINR } from "@/lib/format";
import { useStore } from "@/components/providers";
import { Badge, PriceBlock, StarRating, cn } from "@/components/ui";
import { useToast } from "@/components/providers";

export function ProductCard({ product, view = "grid" }: { product: Product; view?: "grid" | "list" }) {
  const { addToCart, toggleWishlist, wishlist, toggleCompare, compare } = useStore();
  const { push } = useToast();
  const [quickView, setQuickView] = useState(false);
  const [variant, setVariant] = useState(0);
  const wished = wishlist.includes(product.slug);
  const comparing = compare.includes(product.slug);
  const activeVariant = product.variants?.[variant];
  const price = activeVariant?.price ?? product.price;
  const mrp = activeVariant?.mrp ?? product.mrp;
  const off = discountPercent(price, mrp);
  const stockLabel = product.stock === 0 ? "Out of stock" : product.stock <= 5 ? `Only ${product.stock} left` : "In stock";

  const add = () =>
    addToCart(product, {
      price,
      mrp,
      storage: activeVariant?.label,
      color: product.colors[0]?.name,
    });

  return (
    <>
      <article
        className={cn(
          "group relative flex overflow-hidden rounded-2xl border border-line bg-white card-lift",
          view === "grid" ? "flex-col" : "flex-col sm:flex-row"
        )}
      >
        <div className={cn("relative overflow-hidden bg-mist", view === "grid" ? "aspect-[4/3]" : "sm:w-64 aspect-[4/3] sm:aspect-auto")}>
          <Link href={`/p/${product.slug}`} aria-label={product.name} className="absolute inset-0 z-10" />
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes={view === "grid" ? "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px" : "320px"}
            className="object-cover transition duration-700 group-hover:scale-[1.04]"
          />
          <div className="absolute left-3 top-3 z-20 flex flex-col gap-1.5">
            {product.badges?.slice(0, 1).map((badge) => (
              <Badge key={badge} tone={badge === "Bestseller" ? "gold" : "dark"}>
                {badge}
              </Badge>
            ))}
            {off >= 15 && (
              <Badge tone="success">{off}% off</Badge>
            )}
          </div>
          <div className="absolute right-3 top-3 z-20 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => toggleWishlist(product.slug)}
              aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
              aria-pressed={wished}
              className={cn(
                "flex size-9 items-center justify-center rounded-full border border-white/60 bg-white/90 backdrop-blur transition hover:bg-white",
                wished ? "text-danger" : "text-ink-600"
              )}
            >
              <Heart className={cn("size-4", wished && "fill-current")} />
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(product.slug)}
              aria-label={comparing ? `Remove ${product.name} from comparison` : `Compare ${product.name}`}
              className={cn(
                "hidden size-9 items-center justify-center rounded-full border border-white/60 bg-white/90 text-ink-600 backdrop-blur transition hover:bg-white sm:flex",
                comparing && "text-volt-600"
              )}
            >
              <Scale className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setQuickView(true)}
              className="hidden rounded-full border border-white/60 bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-ink-700 backdrop-blur transition hover:bg-white group-hover:flex"
            >
              Quick view
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">{product.brand}</p>
            <span className={cn("text-[11px] font-medium", product.stock === 0 ? "text-danger" : product.stock <= 5 ? "text-gold-600" : "text-success")}>
              {stockLabel}
            </span>
          </div>
          <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-ink-900">
            <Link href={`/p/${product.slug}`} className="transition hover:text-volt-600">
              {product.name}
            </Link>
          </h3>
          {view === "list" && <p className="mt-2 hidden text-sm leading-6 text-ink-400 sm:block">{product.summary}</p>}
          <div className="mt-2">
            <StarRating value={product.rating} count={product.reviewCount} />
          </div>
          <div className="mt-3 flex items-end justify-between gap-2">
            <PriceBlock price={price} mrp={mrp} size="sm" />
            {product.variants && product.variants.length > 1 && (
              <span className="text-[11px] text-ink-400">{product.variants.length} options</span>
            )}
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-ink-400">
            <Truck className="size-3.5" aria-hidden="true" />
            {product.deliveryDays === 1 ? "Next-day delivery" : `Delivery in ${product.deliveryDays} days`} · Free above ₹999
          </p>
          <div className="mt-3 flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                if (product.stock === 0) {
                  push(`Back-in-stock alert noted for ${product.name}. Demo build — no email will be sent.`, "info");
                  return;
                }
                add();
              }}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-ink-900 text-[13px] font-semibold text-white transition hover:bg-ink-800"
            >
              <ShoppingBag className="size-4" />
              {product.stock === 0 ? "Notify me" : "Add to cart"}
            </button>
            <Link
              href={`/p/${product.slug}`}
              className="hidden h-10 items-center justify-center rounded-full border border-line px-3 text-[13px] font-semibold text-ink-700 transition hover:border-ink-900 sm:inline-flex"
            >
              Details
            </Link>
          </div>
        </div>
      </article>

      {quickView && (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-ink-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view: ${product.name}`}
          onClick={() => setQuickView(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl animate-[pop_0.22s_ease-out] overflow-auto rounded-t-2xl bg-white sm:rounded-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-line p-5">
              <div>
                <p className="eyebrow text-gold-600">{product.brand}</p>
                <h3 className="mt-1 text-lg font-semibold">{product.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setQuickView(false)}
                aria-label="Close quick view"
                className="rounded-full p-2 text-ink-400 transition hover:bg-mist hover:text-ink-900"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="grid gap-5 p-5 sm:grid-cols-[200px_1fr]">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-mist">
                <Image src={product.image} alt={product.name} fill sizes="200px" className="object-cover" />
              </div>
              <div>
                <StarRating value={product.rating} count={product.reviewCount} />
                <div className="mt-2">
                  <PriceBlock price={price} mrp={mrp} />
                </div>
                <ul className="mt-3 space-y-1.5">
                  {product.highlights.slice(0, 3).map((h) => (
                    <li key={h} className="flex gap-2 text-[13px] leading-5 text-ink-600">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-success" />
                      {h}
                    </li>
                  ))}
                </ul>
                {product.variants && (
                  <div className="mt-4">
                    <p className="mb-1.5 text-xs font-semibold text-ink-700">Configuration</p>
                    <div className="flex flex-wrap gap-2">
                      {product.variants.map((option, i) => (
                        <button
                          key={option.label}
                          type="button"
                          onClick={() => setVariant(i)}
                          className={cn(
                            "rounded-full border px-3 py-1.5 text-xs font-medium transition",
                            i === variant
                              ? "border-ink-900 bg-ink-900 text-white"
                              : "border-line text-ink-600 hover:border-ink-900/40"
                          )}
                        >
                          {option.label} · {formatINR(option.price)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 border-t border-line p-5">
              <button
                type="button"
                onClick={() => {
                  add();
                  setQuickView(false);
                }}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-ink-900 text-sm font-semibold text-white transition hover:bg-ink-800"
              >
                <Plus className="size-4" /> Add to cart
              </button>
              <Link
                href={`/p/${product.slug}`}
                className="inline-flex h-11 items-center justify-center rounded-full border border-line px-5 text-sm font-semibold text-ink-800 transition hover:border-ink-900"
              >
                Full details
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
