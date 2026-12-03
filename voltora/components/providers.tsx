"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import type { Address, CartLine, Product } from "@/lib/types";
import { readLocal, useHydrated, useLocalJson, writeLocal } from "@/lib/local-store";

/* ---------------------------------- Toasts --------------------------------- */

type Toast = { id: number; message: string; kind: "success" | "error" | "info" };
type ToastContextValue = { push: (message: string, kind?: Toast["kind"]) => void };

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}

function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);

  const push = useCallback((message: string, kind: Toast["kind"] = "success") => {
    const id = counter.current++;
    setToasts((current) => [...current.slice(-2), { id, message, kind }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end sm:px-6"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex w-full max-w-sm animate-[pop_0.25s_ease-out] items-start gap-3 rounded-xl border border-line bg-white px-4 py-3 shadow-[0_18px_40px_-20px_rgba(8,13,25,0.45)]"
          >
            {toast.kind === "success" ? (
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
            ) : toast.kind === "error" ? (
              <XCircle className="mt-0.5 size-5 shrink-0 text-danger" />
            ) : (
              <Info className="mt-0.5 size-5 shrink-0 text-volt-500" />
            )}
            <p className="flex-1 text-sm leading-5 text-ink-900">{toast.message}</p>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setToasts((current) => current.filter((t) => t.id !== toast.id))}
              className="rounded p-1 text-ink-400 transition hover:bg-mist hover:text-ink-900"
            >
              <X className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/* -------------------------------- Commerce -------------------------------- */

export type Profile = { name: string; email: string; phone: string };

type Persisted = {
  cart: CartLine[];
  wishlist: string[];
  compare: string[];
  recent: string[];
  myOrders: string[];
  profile: Profile;
  addresses: Address[];
};

const EMPTY: Persisted = {
  cart: [],
  wishlist: [],
  compare: [],
  recent: [],
  myOrders: [],
  profile: { name: "", email: "", phone: "" },
  addresses: [],
};

const STORAGE_KEY = "voltora.store.v1";

type CommerceContextValue = Persisted & {
  ready: boolean;
  cartCount: number;
  cartSubtotal: number;
  cartMrp: number;
  addToCart: (product: Product, options?: { qty?: number; color?: string; storage?: string; price?: number; mrp?: number }) => void;
  removeFromCart: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clearCart: () => void;
  toggleWishlist: (slug: string) => void;
  toggleCompare: (slug: string) => void;
  markViewed: (slug: string) => void;
  rememberOrder: (id: string) => void;
  saveProfile: (profile: Profile) => void;
  saveAddress: (address: Address) => void;
  removeAddress: (pincode: string, line1: string) => void;
  has: (slug: string) => boolean;
};

const CommerceContext = createContext<CommerceContextValue | null>(null);

export function useStore() {
  const ctx = useContext(CommerceContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const state = useLocalJson<Persisted>(STORAGE_KEY, EMPTY);
  const hydrated = useHydrated();
  const { push } = useToast();

  const update = useCallback((updater: (current: Persisted) => Persisted) => {
    writeLocal<Persisted>(STORAGE_KEY, updater);
  }, []);

  const addToCart = useCallback<CommerceContextValue["addToCart"]>(
    (product, options = {}) => {
      const qty = options.qty ?? 1;
      const color = options.color ?? product.colors[0]?.name;
      const storage = options.storage ?? product.variants?.[0]?.label;
      const price = options.price ?? product.variants?.[0]?.price ?? product.price;
      const mrp = options.mrp ?? product.variants?.[0]?.mrp ?? product.mrp;
      const key = `${product.slug}|${color ?? ""}|${storage ?? ""}`;
      const maxQty = Math.min(product.stock, 10);
      update((current) => {
        const existing = current.cart.find((line) => line.key === key);
        const cart = existing
          ? current.cart.map((line) =>
              line.key === key ? { ...line, qty: Math.min(line.qty + qty, maxQty) } : line
            )
          : [
              ...current.cart,
              {
                key,
                productId: product.id,
                slug: product.slug,
                name: product.name,
                brand: product.brand,
                image: product.image,
                color,
                storage,
                price,
                mrp,
                qty: Math.min(qty, maxQty),
                maxQty,
              },
            ];
        return { ...current, cart };
      });
      push(`${product.name} added to cart`);
    },
    [push, update]
  );

  const removeFromCart = useCallback(
    (key: string) => {
      update((current) => ({ ...current, cart: current.cart.filter((line) => line.key !== key) }));
    },
    [update]
  );

  const setQty = useCallback(
    (key: string, qty: number) => {
      update((current) => ({
        ...current,
        cart: current.cart
          .map((line) => (line.key === key ? { ...line, qty: Math.max(0, Math.min(qty, line.maxQty)) } : line))
          .filter((line) => line.qty > 0),
      }));
    },
    [update]
  );

  const clearCart = useCallback(() => {
    update((current) => ({ ...current, cart: [] }));
  }, [update]);

  const toggleWishlist = useCallback(
    (slug: string) => {
      // Read the latest persisted list rather than a render-time snapshot so rapid
      // clicks toggle correctly instead of adding duplicates.
      const latest = readLocal<Persisted>(STORAGE_KEY, EMPTY);
      const exists = latest.wishlist.includes(slug);
      update((current) => {
        const wishlist = Array.from(new Set(current.wishlist));
        return {
          ...current,
          wishlist: exists ? wishlist.filter((s) => s !== slug) : [slug, ...wishlist],
        };
      });
      push(exists ? "Removed from wishlist" : "Saved to wishlist", exists ? "info" : "success");
    },
    [push, update]
  );

  const toggleCompare = useCallback(
    (slug: string) => {
      const latest = readLocal<Persisted>(STORAGE_KEY, EMPTY);
      const exists = latest.compare.includes(slug);
      const unique = Array.from(new Set(latest.compare));
      if (!exists && unique.length >= 4) {
        push("You can compare up to 4 products at a time", "error");
        return;
      }
      update((current) => {
        const compare = Array.from(new Set(current.compare));
        return {
          ...current,
          compare: exists ? compare.filter((s) => s !== slug) : [...compare, slug],
        };
      });
      push(exists ? "Removed from comparison" : "Added to comparison", exists ? "info" : "success");
    },
    [push, update]
  );

  const markViewed = useCallback(
    (slug: string) => {
      update((current) => ({
        ...current,
        recent: [slug, ...current.recent.filter((s) => s !== slug)].slice(0, 10),
      }));
    },
    [update]
  );

  const rememberOrder = useCallback(
    (id: string) => {
      update((current) => ({
        ...current,
        myOrders: [id, ...current.myOrders.filter((o) => o !== id)],
      }));
    },
    [update]
  );

  const saveProfile = useCallback(
    (profile: Profile) => {
      update((current) => ({ ...current, profile }));
    },
    [update]
  );

  const saveAddress = useCallback(
    (address: Address) => {
      update((current) => ({
        ...current,
        addresses: [
          address,
          ...current.addresses.filter((a) => !(a.line1 === address.line1 && a.pincode === address.pincode)),
        ],
      }));
    },
    [update]
  );

  const removeAddress = useCallback(
    (pincode: string, line1: string) => {
      update((current) => ({
        ...current,
        addresses: current.addresses.filter((a) => !(a.pincode === pincode && a.line1 === line1)),
      }));
    },
    [update]
  );

  const wishlist = useMemo(() => Array.from(new Set(state.wishlist)), [state.wishlist]);
  const compare = useMemo(() => Array.from(new Set(state.compare)), [state.compare]);

  const has = useCallback((slug: string) => wishlist.includes(slug), [wishlist]);

  const cartCount = state.cart.reduce((sum, line) => sum + line.qty, 0);
  const cartSubtotal = state.cart.reduce((sum, line) => sum + line.price * line.qty, 0);
  const cartMrp = state.cart.reduce((sum, line) => sum + line.mrp * line.qty, 0);

  const value = useMemo<CommerceContextValue>(
    () => ({
      ...state,
      wishlist,
      compare,
      ready: hydrated,
      cartCount,
      cartSubtotal,
      cartMrp,
      addToCart,
      removeFromCart,
      setQty,
      clearCart,
      toggleWishlist,
      toggleCompare,
      markViewed,
      rememberOrder,
      saveProfile,
      saveAddress,
      removeAddress,
      has,
    }),
    [
      state, wishlist, compare, hydrated, cartCount, cartSubtotal, cartMrp, addToCart, removeFromCart, setQty,
      clearCart, toggleWishlist, toggleCompare, markViewed, rememberOrder, saveProfile, saveAddress,
      removeAddress, has,
    ]
  );

  return <CommerceContext.Provider value={value}>{children}</CommerceContext.Provider>;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <StoreProvider>{children}</StoreProvider>
    </ToastProvider>
  );
}
