"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Heart, Lock, ShieldCheck, ShoppingBag, Tag, Trash2, Truck, X } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING } from "@/lib/constants";
import { formatINR } from "@/lib/format";
import { useStore } from "@/components/providers";
import { Button, ButtonLink, EmptyState, PriceBlock, Skeleton } from "@/components/ui";

export default function CartPage() {
  const { cart, ready, cartSubtotal, cartMrp, setQty, removeFromCart, toggleWishlist } = useStore();
  const [couponInput, setCouponInput] = useState("");
  const [applied, setApplied] = useState<{ code: string; discount: number; message: string } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [checking, setChecking] = useState(false);

  const discount = applied?.discount ?? 0;
  const shipping = cartSubtotal - discount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
  const total = Math.max(0, cartSubtotal - discount + shipping);
  const savings = cartMrp - cartSubtotal + discount;
  const gap = Math.max(0, FREE_SHIPPING_THRESHOLD - (cartSubtotal - discount));
  const itemCount = cart.reduce((sum, line) => sum + line.qty, 0);

  const applyCoupon = async () => {
    const code = couponInput.trim();
    if (!code) return;
    setChecking(true);
    setCouponError("");
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (data.ok) {
        setApplied({ code: data.code, discount: data.discount, message: data.message });
        setCouponInput("");
      } else {
        setApplied(null);
        setCouponError(data.error ?? "That coupon could not be applied.");
      }
    } catch {
      setCouponError("Could not validate the coupon. Please try again.");
    } finally {
      setChecking(false);
    }
  };

  if (!ready) {
    return (
      <div className="wrap py-10">
        <Skeleton className="h-8 w-40" />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {[0, 1].map((i) => <Skeleton key={i} className="h-36" />)}
          </div>
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="wrap py-16">
        <EmptyState
          icon={<ShoppingBag className="size-6" />}
          title="Your cart is empty"
          description="Phones, laptops, audio and appliances — everything in the catalogue is a click away. Your cart is saved on this device."
          action={<ButtonLink href="/search">Start shopping</ButtonLink>}
        />
      </div>
    );
  }

  return (
    <div className="bg-mist/40 pb-16">
      <div className="wrap py-8">
        <nav aria-label="Breadcrumb" className="text-xs text-ink-400">
          <Link href="/" className="hover:text-ink-900">Home</Link> <span className="mx-1">/</span>{" "}
          <span className="font-medium text-ink-700">Cart</span>
        </nav>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
          <h1 className="font-display text-3xl font-semibold">Shopping cart</h1>
          <p className="text-sm text-ink-500">
            {itemCount} {itemCount === 1 ? "item" : "items"} · {formatINR(cartSubtotal)}
          </p>
        </div>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-3">
            {gap > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-gold-100 bg-gold-50 px-4 py-3 text-xs text-gold-600">
                <Truck className="size-4" />
                Add {formatINR(gap)} more for free delivery.
              </div>
            )}
            {cart.map((line) => (
              <article key={line.key} className="rounded-2xl border border-line bg-white p-4">
                <div className="flex gap-4">
                  <Link href={`/p/${line.slug}`} className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-mist sm:size-28">
                    <Image src={line.image} alt={line.name} fill sizes="112px" className="object-cover" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">{line.brand}</p>
                        <h2 className="mt-0.5 text-sm font-semibold leading-snug text-ink-900 sm:text-[15px]">
                          <Link href={`/p/${line.slug}`} className="hover:text-volt-600">{line.name}</Link>
                        </h2>
                        <p className="mt-1 text-[11px] text-ink-400">
                          {[line.color, line.storage].filter(Boolean).join(" · ") || "Standard configuration"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(line.key)}
                        aria-label={`Remove ${line.name}`}
                        className="rounded-full p-1.5 text-ink-400 transition hover:bg-danger-soft hover:text-danger"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                      <PriceBlock price={line.price * line.qty} mrp={line.mrp * line.qty} size="sm" showEmi={false} />
                      <div className="flex items-center gap-2">
                        <div className="flex items-center rounded-full border border-line">
                          <button
                            type="button"
                            onClick={() => setQty(line.key, line.qty - 1)}
                            aria-label="Decrease quantity"
                            className="flex size-8 items-center justify-center text-ink-500 transition hover:text-ink-900"
                          >
                            −
                          </button>
                          <span className="w-7 text-center text-xs font-semibold">{line.qty}</span>
                          <button
                            type="button"
                            onClick={() => setQty(line.key, line.qty + 1)}
                            disabled={line.qty >= line.maxQty}
                            aria-label="Increase quantity"
                            className="flex size-8 items-center justify-center text-ink-500 transition hover:text-ink-900 disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-3 text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          toggleWishlist(line.slug);
                          removeFromCart(line.key);
                        }}
                        className="inline-flex items-center gap-1 font-medium text-ink-500 hover:text-ink-900"
                      >
                        <Heart className="size-3.5" /> Save for later
                      </button>
                      {line.qty >= line.maxQty && (
                        <span className="text-gold-600">Maximum available quantity reached</span>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}

            <Link href="/search" className="inline-flex items-center gap-1 pt-2 text-sm font-semibold text-volt-600 hover:text-volt-700">
              Continue shopping <ArrowRight className="size-4" />
            </Link>
          </div>

          <aside className="lg:sticky lg:top-32">
            <div className="rounded-2xl border border-line bg-white p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-700">Order summary</h2>

              <div className="mt-4">
                <label htmlFor="coupon" className="flex items-center gap-1.5 text-xs font-medium text-ink-600">
                  <Tag className="size-3.5" /> Coupon code
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="coupon"
                    value={couponInput}
                    onChange={(event) => {
                      setCouponInput(event.target.value.toUpperCase());
                      setCouponError("");
                    }}
                    onKeyDown={(event) => event.key === "Enter" && applyCoupon()}
                    placeholder="VOLT10"
                    className="h-9 flex-1 rounded-lg border border-line px-3 text-xs uppercase outline-none focus:border-volt-500"
                  />
                  <Button size="sm" variant="subtle" onClick={applyCoupon} disabled={checking} className="h-9">
                    {checking ? "Checking…" : "Apply"}
                  </Button>
                </div>
                {couponError && <p className="mt-1.5 text-[11px] text-danger">{couponError}</p>}
                {applied && (
                  <p className="mt-1.5 flex items-center justify-between gap-2 rounded-lg bg-success-soft px-2.5 py-1.5 text-[11px] font-medium text-success">
                    <span className="flex items-center gap-1"><Check className="size-3.5" /> {applied.code} applied</span>
                    <button type="button" onClick={() => setApplied(null)} aria-label="Remove coupon" className="text-success/70">
                      <X className="size-3.5" />
                    </button>
                  </p>
                )}
                <p className="mt-2 text-[10px] text-ink-400">Try VOLT10 (10% up to ₹2,500) or FIRST500.</p>
              </div>

              <dl className="mt-4 space-y-2 border-t border-line pt-4 text-xs">
                <div className="flex justify-between text-ink-600">
                  <dt>MRP total</dt>
                  <dd className="line-through text-ink-400">{formatINR(cartMrp)}</dd>
                </div>
                <div className="flex justify-between text-ink-600">
                  <dt>Subtotal</dt>
                  <dd className="font-medium text-ink-900">{formatINR(cartSubtotal)}</dd>
                </div>
                {applied && (
                  <div className="flex justify-between text-success">
                    <dt>Coupon {applied.code}</dt>
                    <dd>− {formatINR(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-ink-600">
                  <dt>Delivery</dt>
                  <dd>{shipping === 0 ? <span className="text-success">Free</span> : formatINR(shipping)}</dd>
                </div>
                <div className="flex justify-between border-t border-line pt-2 text-base font-semibold text-ink-900">
                  <dt>Total payable</dt>
                  <dd>{formatINR(total)}</dd>
                </div>
                <p className="text-right text-[10px] text-ink-400">Inclusive of GST · Coupon validated server-side at checkout</p>
              </dl>

              {savings > 0 && (
                <p className="mt-3 rounded-lg bg-success-soft px-3 py-2 text-[11px] font-medium text-success">
                  You save {formatINR(savings)} on this order
                </p>
              )}

              <ButtonLink
                href={`/checkout${applied ? `?coupon=${applied.code}` : ""}`}
                className="mt-4 w-full"
                size="lg"
              >
                Proceed to checkout <ArrowRight className="size-4" />
              </ButtonLink>

              <ul className="mt-4 space-y-2 text-[11px] text-ink-500">
                <li className="flex items-center gap-2"><Lock className="size-3.5 text-volt-600" /> Encrypted checkout, no card data stored</li>
                <li className="flex items-center gap-2"><ShieldCheck className="size-3.5 text-volt-600" /> 7-day replacement with pickup</li>
                <li className="flex items-center gap-2"><Truck className="size-3.5 text-volt-600" /> Free delivery above ₹999</li>
              </ul>
            </div>

            <div className="mt-3 rounded-2xl border border-line bg-white p-4 text-[11px] leading-5 text-ink-400">
              Prices and stock are re-validated on the server when the order is placed. If a product sells out in the
              meantime, checkout stops with a clear message instead of accepting an oversold order.
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
