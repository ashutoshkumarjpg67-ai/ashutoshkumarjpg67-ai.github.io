"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ChevronDown,
  Heart,
  MapPin,
  Menu,
  Scale,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { categories } from "@/lib/data/categories";
import { pincodeIsServiceable } from "@/lib/format";
import { useStore } from "@/components/providers";
import { Logo } from "@/components/logo";
import { SearchBox } from "@/components/search-box";
import { Button, cn } from "@/components/ui";
import { useLocalJson, writeLocal } from "@/lib/local-store";

const PIN_KEY = "voltora.pincode";

function AnnouncementBar() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <div className="relative bg-ink-950 text-white">
      <div className="wrap flex h-9 items-center justify-center gap-6 pr-8 text-[11px] tracking-wide text-white/75 sm:text-xs">
        <span className="hidden items-center gap-1.5 sm:flex">
          <Sparkles className="size-3.5 text-gold-400" /> No-cost EMI on 9 months
        </span>
        <span className="hidden h-3 w-px bg-white/20 sm:block" />
        <span>Free delivery above ₹999 · 7-day replacement</span>
        <span className="hidden h-3 w-px bg-white/20 sm:block" />
        <span className="hidden items-center gap-1.5 md:flex">
          <span className="size-1.5 rounded-full bg-gold-400" /> GST invoice on every order
        </span>
      </div>
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Dismiss announcement"
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-white/50 transition hover:text-white"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}

function LocationPicker({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [pincode, setPincode] = useState("");
  const saved = useLocalJson<string>(PIN_KEY, "");
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const check = () => {
    const result = pincodeIsServiceable(pincode);
    if (!result.ok) {
      setStatus({ ok: false, text: "We do not deliver to this PIN code yet." });
      return;
    }
    writeLocal<string>(PIN_KEY, pincode);
    setStatus({ ok: true, text: `Deliverable in ${result.etaDays} day${result.etaDays > 1 ? "s" : ""}.` });
    window.setTimeout(() => setOpen(false), 900);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "items-center gap-1.5 rounded-full px-2 py-1.5 text-xs font-medium text-ink-600 transition hover:bg-mist",
          compact ? "flex w-full justify-start text-left" : "hidden xl:flex"
        )}
      >
        <MapPin className="size-4 text-volt-500" aria-hidden="true" />
        <span className="flex flex-col items-start leading-tight">
          <span className="text-[10px] uppercase tracking-wider text-ink-400">Deliver to</span>
          <span className="text-ink-900">{saved || "Select PIN"}</span>
        </span>
        <ChevronDown className="size-3.5 text-ink-400" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choose delivery location"
          className="fixed inset-0 z-[95] flex items-center justify-center bg-ink-950/50 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md animate-[pop_0.2s_ease-out] rounded-2xl bg-white p-6 shadow-panel"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="eyebrow text-gold-600">Delivery</p>
                <h2 className="mt-1 text-xl font-semibold">Where should we deliver?</h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="rounded-full p-1.5 text-ink-400 hover:bg-mist hover:text-ink-900"
              >
                <X className="size-5" />
              </button>
            </div>
            <p className="mt-2 text-sm leading-6 text-ink-400">
              Enter your 6-digit PIN code to see delivery dates, serviceability and installation options.
            </p>
            <div className="mt-4 flex gap-2">
              <input
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(event) => {
                  setPincode(event.target.value.replace(/\D/g, ""));
                  setStatus(null);
                }}
                onKeyDown={(event) => event.key === "Enter" && check()}
                placeholder="e.g. 560038"
                aria-label="PIN code"
                className="h-11 flex-1 rounded-xl border border-line px-4 text-sm outline-none focus:border-volt-500 focus:ring-4 focus:ring-volt-500/10"
              />
              <Button onClick={check} disabled={pincode.length !== 6}>
                Check
              </Button>
            </div>
            {status && (
              <p className={cn("mt-3 text-xs font-medium", status.ok ? "text-success" : "text-danger")}>{status.text}</p>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function MegaMenu({ slug }: { slug: string }) {
  const category = categories.find((c) => c.slug === slug);
  if (!category) return null;
  return (
    <div className="pointer-events-none invisible absolute left-0 top-full z-50 w-[min(90vw,880px)] translate-y-1 pt-2 opacity-0 transition duration-200 group-hover/nav:pointer-events-auto group-hover/nav:visible group-hover/nav:translate-y-0 group-hover/nav:opacity-100 group-focus-within/nav:pointer-events-auto group-focus-within/nav:visible group-focus-within/nav:translate-y-0 group-focus-within/nav:opacity-100">
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-panel">
        <div className="grid grid-cols-3 gap-6 p-6">
          <div className="col-span-2">
            <p className="eyebrow mb-3 text-gold-600">{category.tagline}</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2">
              {category.subcategories.map((sub) => (
                <li key={sub.slug}>
                  <Link
                    href={`/c/${category.slug}?sub=${sub.slug}`}
                    className="block rounded-md px-2 py-1.5 text-sm text-ink-600 transition hover:bg-mist hover:text-ink-900"
                  >
                    {sub.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href={`/c/${category.slug}`}
              className="mt-4 inline-flex text-sm font-semibold text-volt-600 hover:text-volt-700"
            >
              Shop all {category.name.toLowerCase()} →
            </Link>
          </div>
          <div className="flex flex-col justify-between rounded-xl bg-ink-950 p-5 text-white">
            <div>
              <p className="eyebrow text-gold-400">Ashutosh Electronics edit</p>
              <p className="mt-2 font-display text-lg font-semibold leading-snug">
                {category.name} worth the upgrade
              </p>
              <p className="mt-2 text-xs leading-5 text-white/60">{category.blurb}</p>
            </div>
            <Link
              href={`/c/${category.slug}?sort=rating`}
              className="mt-5 inline-flex w-fit items-center gap-1 rounded-full bg-gold-500 px-4 py-2 text-xs font-semibold text-ink-950"
            >
              Top rated picks
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SiteHeader() {
  const { cartCount, cartSubtotal, wishlist, compare, ready } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <AnnouncementBar />
      <header className="sticky top-0 z-50 border-b border-line bg-white/92 backdrop-blur-xl">
        <div className="wrap flex h-16 items-center gap-3 lg:gap-5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="rounded-lg p-2 text-ink-700 transition hover:bg-mist lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <Logo />
          <LocationPicker />
          <SearchBox className="hidden flex-1 md:block md:max-w-xl" />
          <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
            <Link
              href="/compare"
              className="relative hidden rounded-lg p-2.5 text-ink-700 transition hover:bg-mist hover:text-ink-900 sm:block"
              aria-label={`Compare products (${compare.length})`}
            >
              <Scale className="size-5" />
              {ready && compare.length > 0 && (
                <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-volt-500 text-[9px] font-bold text-white">
                  {compare.length}
                </span>
              )}
            </Link>
            <Link
              href="/account"
              className="hidden rounded-lg p-2.5 text-ink-700 transition hover:bg-mist hover:text-ink-900 sm:block"
              aria-label="Your account"
            >
              <User className="size-5" />
            </Link>
            <Link
              href="/wishlist"
              className="relative rounded-lg p-2.5 text-ink-700 transition hover:bg-mist hover:text-ink-900"
              aria-label={`Wishlist (${wishlist.length})`}
            >
              <Heart className="size-5" />
              {ready && wishlist.length > 0 && (
                <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-danger text-[9px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link
              href="/cart"
              className="flex items-center gap-2 rounded-full bg-ink-900 px-3 py-2 text-white transition hover:bg-ink-800 sm:px-4"
              aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
            >
              <ShoppingBag className="size-4" />
              <span className="hidden text-xs font-semibold sm:block">
                {cartCount > 0 ? `${cartCount} · ₹${cartSubtotal.toLocaleString("en-IN")}` : "Cart"}
              </span>
            </Link>
          </div>
        </div>

        <div className="wrap pb-2 md:hidden">
          <SearchBox />
        </div>

        <nav aria-label="Product categories" className="wrap hidden border-t border-line/70 lg:block">
          <ul className="flex items-center gap-1 py-1.5 text-[13px] font-medium">
            <li>
              <Link href="/c/smartphones" className="rounded-full px-3 py-2 font-semibold text-volt-600 hover:bg-volt-50">
                New launches
              </Link>
            </li>
            {categories.map((category) => (
              <li key={category.slug} className="group/nav relative">
                <Link
                  href={`/c/${category.slug}`}
                  className="flex items-center gap-1 rounded-full px-3 py-2 text-ink-700 transition hover:bg-mist hover:text-ink-900"
                >
                  {category.name}
                  <ChevronDown className="size-3 text-ink-300 transition group-hover/nav:rotate-180" aria-hidden="true" />
                </Link>
                <MegaMenu slug={category.slug} />
              </li>
            ))}
            <li>
              <Link href="/c/audio?sort=discount" className="rounded-full px-3 py-2 font-semibold text-gold-600 hover:bg-gold-50">
                Deals
              </Link>
            </li>
            <li className="ml-auto">
              <Link href="/assistant" className="flex items-center gap-1.5 rounded-full bg-volt-50 px-3 py-2 text-volt-700 hover:bg-volt-100">
                <Sparkles className="size-3.5" /> AI shopping assistant
              </Link>
            </li>
          </ul>
        </nav>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-[96] flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative flex h-full w-[86%] max-w-sm animate-[fade-in_0.2s_ease-out] flex-col overflow-y-auto bg-white">
            <div className="flex items-center justify-between border-b border-line p-4">
              <Logo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="rounded-full p-2 text-ink-500 hover:bg-mist"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="border-b border-line p-4">
              <SearchBox />
            </div>
            <div className="border-b border-line px-2 py-1.5">
              <LocationPicker compact />
            </div>
            <nav
              aria-label="Mobile categories"
              className="flex-1 p-4"
              onClick={(event) => {
                if ((event.target as HTMLElement).closest("a")) setMobileOpen(false);
              }}
            >
              <p className="eyebrow mb-3 text-gold-600">Shop by category</p>
              <ul className="space-y-1">
                {categories.map((category) => (
                  <li key={category.slug}>
                    <details className="group rounded-lg">
                      <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-2 py-2.5 text-sm font-medium text-ink-800 [&::-webkit-details-marker]:hidden">
                        {category.name}
                        <ChevronDown className="size-4 text-ink-400 transition group-open:rotate-180" />
                      </summary>
                      <ul className="mb-1 ml-2 border-l border-line pl-3">
                        {category.subcategories.map((sub) => (
                          <li key={sub.slug}>
                            <Link
                              href={`/c/${category.slug}?sub=${sub.slug}`}
                              className="block py-1.5 text-sm text-ink-500"
                            >
                              {sub.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </details>
                  </li>
                ))}
              </ul>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <Link href="/account" className="rounded-xl bg-mist px-3 py-3 text-sm font-semibold text-ink-800">
                  My account
                </Link>
                <Link href="/orders" className="rounded-xl bg-mist px-3 py-3 text-sm font-semibold text-ink-800">
                  My orders
                </Link>
                <Link href="/wishlist" className="rounded-xl bg-mist px-3 py-3 text-sm font-semibold text-ink-800">
                  Wishlist
                </Link>
                <Link href="/assistant" className="rounded-xl bg-ink-900 px-3 py-3 text-sm font-semibold text-white">
                  AI assistant
                </Link>
              </div>
            </nav>
            <div className="border-t border-line p-4 text-xs text-ink-400">
              Support · <Link href="/support" className="underline">Help centre</Link> · 1800 000 000
            </div>
          </div>
        </div>
      )}
    </>
  );
}
