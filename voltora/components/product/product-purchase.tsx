"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck, Check, ChevronRight, CreditCard, Heart, Loader2, MapPin, Scale, ShieldCheck, ShoppingBag, Sparkles, TicketPercent, Truck,
} from "lucide-react";
import type { Product } from "@/lib/types";
import { discountPercent, emiPerMonth, formatINR } from "@/lib/format";
import { coupons } from "@/lib/data/coupons";
import { useStore } from "@/components/providers";
import { Badge, StarRating, cn } from "@/components/ui";

const emiPlans = [
  { months: 3, rate: 0 },
  { months: 6, rate: 0 },
  { months: 9, rate: 0 },
  { months: 12, rate: 13 },
  { months: 18, rate: 13 },
  { months: 24, rate: 13 },
];

function emiFor(principal: number, months: number, annualRate: number) {
  if (annualRate === 0) return Math.round(principal / months);
  const r = annualRate / 12 / 100;
  return Math.round((principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1));
}

export function ProductPurchase({ product, stock }: { product: Product; stock: number }) {
  const router = useRouter();
  const { addToCart, toggleWishlist, wishlist, toggleCompare, compare, markViewed } = useStore();
  const [colorIndex, setColorIndex] = useState(0);
  const [variantIndex, setVariantIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [pin, setPin] = useState("");
  const [pinState, setPinState] = useState<{ status: "idle" | "loading" | "ok" | "error"; message?: string }>({ status: "idle" });
  const [emiMonths, setEmiMonths] = useState(9);

  useEffect(() => {
    markViewed(product.slug);
  }, [product.slug, markViewed]);

  const variant = product.variants?.[variantIndex];
  const price = variant?.price ?? product.price;
  const mrp = variant?.mrp ?? product.mrp;
  const off = discountPercent(price, mrp);
  const color = product.colors[colorIndex];
  const wished = wishlist.includes(product.slug);
  const comparing = compare.includes(product.slug);
  const plan = emiPlans.find((p) => p.months === emiMonths) ?? emiPlans[2];
  const monthly = emiFor(price, plan.months, plan.rate);
  const inStock = stock > 0;

  const options = {
    qty,
    color: color?.name,
    storage: variant?.label,
    price,
    mrp,
  };

  const add = () => addToCart(product, options);
  const buyNow = () => {
    addToCart(product, options);
    router.push("/checkout");
  };

  const checkPin = async () => {
    if (!/^\d{6}$/.test(pin)) {
      setPinState({ status: "error", message: "Enter a 6-digit PIN code." });
      return;
    }
    setPinState({ status: "loading" });
    try {
      const res = await fetch(`/api/serviceability?pincode=${pin}`);
      const data = await res.json();
      setPinState({ status: data.ok ? "ok" : "error", message: data.message });
      if (data.ok) window.localStorage.setItem("voltora.pincode", pin);
    } catch {
      setPinState({ status: "error", message: "Could not check this PIN code. Try again." });
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="gold">{product.brand}</Badge>
        {product.tags.slice(0, 2).map((tag) => (
          <Badge key={tag} tone="neutral">
            {tag.replace(/-/g, " ")}
          </Badge>
        ))}
      </div>
      <h1 className="mt-3 font-display text-2xl font-semibold leading-tight text-ink-900 sm:text-3xl">
        {product.name}
      </h1>
      <p className="mt-2 text-sm leading-6 text-ink-500">{product.summary}</p>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <StarRating value={product.rating} count={product.reviewCount} />
        <a href="#reviews" className="text-xs font-semibold text-volt-600 hover:text-volt-700">
          Read reviews
        </a>
        <span className="flex items-center gap-1 text-xs text-success">
          <BadgeCheck className="size-3.5" /> Verified sellers only
        </span>
      </div>

      <div className="mt-5 rounded-2xl border border-line bg-mist/50 p-4">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="font-display text-3xl font-semibold text-ink-900">{formatINR(price)}</span>
          {off > 0 && (
            <>
              <span className="text-sm text-ink-400 line-through">{formatINR(mrp)}</span>
              <span className="rounded bg-success-soft px-2 py-0.5 text-xs font-bold text-success">{off}% off</span>
            </>
          )}
        </div>
        <p className="mt-1 text-[11px] text-ink-400">Inclusive of all taxes · GST invoice available</p>
        <p className="mt-1 text-xs font-medium text-ink-600">
          EMI from <span className="font-semibold text-ink-900">{formatINR(emiPerMonth(price))}/month</span> · No-cost options available
        </p>

        <div className="mt-3 grid gap-2 text-[11px] text-ink-500 sm:grid-cols-2">
          <p className="flex items-center gap-1.5">
            <Truck className="size-3.5 text-volt-600" /> Free delivery above ₹999
          </p>
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-volt-600" /> {product.warranty}
          </p>
        </div>
      </div>

      {product.colors.length > 0 && (
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">Colour</p>
            <span className="text-xs font-medium text-ink-900">{color?.name}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {product.colors.map((option, index) => (
              <button
                key={option.name}
                type="button"
                onClick={() => setColorIndex(index)}
                aria-label={option.name}
                aria-pressed={index === colorIndex}
                title={option.name}
                className={cn(
                  "flex size-9 items-center justify-center rounded-full border-2 transition",
                  index === colorIndex ? "border-ink-900" : "border-line hover:border-ink-300"
                )}
              >
                <span className="size-6 rounded-full border border-black/10" style={{ backgroundColor: option.hex }} />
              </button>
            ))}
          </div>
        </div>
      )}

      {product.variants && product.variants.length > 1 && (
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
            {product.category === "laptops" || product.category === "computers" ? "Configuration" : "Storage"}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {product.variants.map((option, index) => (
              <button
                key={option.label}
                type="button"
                onClick={() => {
                  setVariantIndex(index);
                  setQty(1);
                }}
                className={cn(
                  "rounded-xl border px-3 py-2 text-left text-xs transition",
                  index === variantIndex
                    ? "border-ink-900 bg-ink-900 text-white"
                    : "border-line bg-white text-ink-700 hover:border-ink-400"
                )}
              >
                <span className="block font-semibold">{option.label}</span>
                <span className={cn("block text-[11px]", index === variantIndex ? "text-white/60" : "text-ink-400")}>
                  {formatINR(option.price)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-full border border-line">
          <button
            type="button"
            onClick={() => setQty((value) => Math.max(1, value - 1))}
            aria-label="Decrease quantity"
            className="flex size-9 items-center justify-center text-lg text-ink-500 transition hover:text-ink-900"
          >
            −
          </button>
          <span className="w-8 text-center text-sm font-semibold">{qty}</span>
          <button
            type="button"
            onClick={() => setQty((value) => Math.min(Math.min(stock, 10), value + 1))}
            aria-label="Increase quantity"
            className="flex size-9 items-center justify-center text-lg text-ink-500 transition hover:text-ink-900"
          >
            +
          </button>
        </div>
        <span className={cn("text-xs font-medium", inStock ? (stock <= 5 ? "text-gold-600" : "text-success") : "text-danger")}>
          {inStock ? (stock <= 5 ? `Only ${stock} left in stock` : "In stock, ready to ship") : "Out of stock"}
        </span>
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={buyNow}
          disabled={!inStock}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gold-500 text-sm font-semibold text-ink-950 transition hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Buy now <ChevronRight className="size-4" />
        </button>
        <button
          type="button"
          onClick={add}
          disabled={!inStock}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink-900 text-sm font-semibold text-white transition hover:bg-ink-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingBag className="size-4" /> Add to cart
        </button>
      </div>
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={() => toggleWishlist(product.slug)}
          className={cn(
            "inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full border text-xs font-semibold transition",
            wished ? "border-danger/30 bg-danger-soft text-danger" : "border-line text-ink-700 hover:border-ink-900"
          )}
        >
          <Heart className={cn("size-4", wished && "fill-current")} /> {wished ? "Saved" : "Wishlist"}
        </button>
        <button
          type="button"
          onClick={() => toggleCompare(product.slug)}
          className={cn(
            "inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full border text-xs font-semibold transition",
            comparing ? "border-volt-300 bg-volt-50 text-volt-700" : "border-line text-ink-700 hover:border-ink-900"
          )}
        >
          <Scale className="size-4" /> {comparing ? "Comparing" : "Compare"}
        </button>
      </div>

      <div className="mt-5 rounded-2xl border border-line p-4">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-900">
          <MapPin className="size-3.5 text-volt-500" /> Delivery & installation
        </p>
        <div className="mt-2 flex gap-2">
          <input
            value={pin}
            onChange={(event) => {
              setPin(event.target.value.replace(/\D/g, "").slice(0, 6));
              setPinState({ status: "idle" });
            }}
            inputMode="numeric"
            placeholder="Enter PIN code"
            aria-label="PIN code for delivery"
            className="h-9 flex-1 rounded-lg border border-line px-3 text-xs outline-none focus:border-volt-500"
          />
          <button
            type="button"
            onClick={checkPin}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-mist px-3 text-xs font-semibold text-ink-800 transition hover:bg-line"
          >
            {pinState.status === "loading" ? <Loader2 className="size-3.5 animate-spin" /> : "Check"}
          </button>
        </div>
        {pinState.status !== "idle" && (
          <p className={cn("mt-2 flex items-start gap-1.5 text-[11px] leading-4", pinState.status === "ok" ? "text-success" : pinState.status === "error" ? "text-danger" : "text-ink-400")}>
            {pinState.status === "ok" && <Check className="size-3.5 shrink-0" />}
            {pinState.message}
          </p>
        )}
        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-ink-400">
          <Truck className="size-3.5" /> Standard delivery in {product.deliveryDays} day{product.deliveryDays > 1 ? "s" : ""} · Installation available for large appliances
        </p>
      </div>

      <div className="mt-4 rounded-2xl border border-line p-4">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-900">
          <TicketPercent className="size-3.5 text-gold-600" /> Offers on this order
        </p>
        <ul className="mt-2 space-y-1.5">
          {coupons.slice(0, 3).map((coupon) => (
            <li key={coupon.code} className="flex items-start gap-2 text-[11px] leading-4 text-ink-500">
              <Sparkles className="mt-0.5 size-3 shrink-0 text-gold-500" />
              <span>
                <span className="font-semibold text-ink-800">{coupon.code}</span> — {coupon.description}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[10px] text-ink-400">Apply a code in the cart. Offers are validated on the server at checkout.</p>
      </div>

      <div className="mt-4 rounded-2xl border border-line p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-900">
            <CreditCard className="size-3.5 text-volt-500" /> EMI calculator
          </p>
          <span className="text-[10px] font-medium text-ink-400">Illustrative, not a financing offer</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {emiPlans.map((option) => (
            <button
              key={option.months}
              type="button"
              onClick={() => setEmiMonths(option.months)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-medium transition",
                option.months === emiMonths ? "border-ink-900 bg-ink-900 text-white" : "border-line text-ink-600 hover:border-ink-400"
              )}
            >
              {option.months} mo{option.rate === 0 ? " · no cost" : ""}
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-ink-500">
          {formatINR(monthly)} × {plan.months} months
          {plan.rate > 0 && <span className="text-ink-400"> at {plan.rate}% p.a.</span>}
          <span className="ml-2 font-semibold text-ink-900">{formatINR(monthly * plan.months)} total</span>
        </p>
        <p className="mt-1 text-[10px] leading-4 text-ink-400">
          No-cost plans are typically available on select credit cards. Card issuance and eligibility are decided by
          your bank; this build does not process financing applications.
        </p>
      </div>
    </div>
  );
}
