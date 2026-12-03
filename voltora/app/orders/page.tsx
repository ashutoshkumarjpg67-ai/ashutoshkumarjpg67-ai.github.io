"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, PackageSearch, Search } from "lucide-react";
import type { Order } from "@/lib/types";
import { formatDate, formatINR } from "@/lib/format";
import { useStore } from "@/components/providers";
import { Badge, Button, ButtonLink, EmptyState, Skeleton } from "@/components/ui";

const statusTone: Record<string, "gold" | "blue" | "dark" | "success" | "danger" | "neutral"> = {
  Pending: "gold",
  Confirmed: "blue",
  Processing: "blue",
  Packed: "blue",
  Shipped: "dark",
  "Out for delivery": "dark",
  Delivered: "success",
  Cancelled: "danger",
  Returned: "neutral",
  Refunded: "neutral",
};

export default function OrdersPage() {
  const { myOrders, ready } = useStore();
  const router = useRouter();
  const [loaded, setLoaded] = useState<{ key: string; orders: Order[] } | null>(null);
  const [lookup, setLookup] = useState("");
  const key = myOrders.join(",");

  useEffect(() => {
    if (!ready || !key) return;
    let cancelled = false;
    Promise.all(
      myOrders.map((id) =>
        fetch(`/api/orders/${encodeURIComponent(id)}`)
          .then((res) => (res.ok ? res.json() : null))
          .catch(() => null)
      )
    )
      .then((results) => {
        if (cancelled) return;
        setLoaded({
          key,
          orders: results.filter(Boolean).map((result) => (result as { order: Order }).order),
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [key, myOrders, ready]);

  const orders = myOrders.length === 0 ? [] : loaded?.key === key ? loaded.orders : null;

  return (
    <div className="wrap py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-gold-600">Your account</p>
          <h1 className="mt-1 font-display text-3xl font-semibold">My orders</h1>
          <p className="mt-1 text-sm text-ink-500">
            Orders placed in this browser. Guest checkout works without an account.
          </p>
        </div>
        <Link href="/account" className="text-sm font-semibold text-volt-600 hover:text-volt-700">
          Account dashboard →
        </Link>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (lookup.trim()) router.push(`/order/${lookup.trim().toUpperCase()}`);
        }}
        className="mt-6 flex max-w-lg gap-2 rounded-2xl border border-line bg-white p-3"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
          <input
            value={lookup}
            onChange={(event) => setLookup(event.target.value.toUpperCase())}
            placeholder="Track an order by ID (e.g. VLT-…)"
            aria-label="Order ID"
            className="h-10 w-full rounded-lg border border-line pl-9 pr-3 text-sm outline-none focus:border-volt-500"
          />
        </div>
        <Button type="submit" variant="subtle">Track</Button>
      </form>

      <div className="mt-8">
        {!ready || orders === null ? (
          <div className="space-y-3">
            {[0, 1].map((i) => <Skeleton key={i} className="h-36" />)}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={<PackageSearch className="size-6" />}
            title="No orders on this device yet"
            description="Place a demo order to see the full confirmation, tracking and cancellation flow. Order IDs are also searchable above."
            action={<ButtonLink href="/search">Start shopping</ButtonLink>}
          />
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <article key={order.id} className="rounded-2xl border border-line bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-ink-900">{order.id}</p>
                      <Badge tone={statusTone[order.status] ?? "neutral"}>{order.status}</Badge>
                      <Badge tone={order.paymentStatus === "Paid" ? "success" : "neutral"}>{order.paymentStatus}</Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-ink-400">
                      Placed {formatDate(order.createdAt)} · {order.items.length} item{order.items.length > 1 ? "s" : ""} · {formatINR(order.total)}
                    </p>
                    <p className="mt-2 text-xs text-ink-500">
                      {order.items.map((item) => item.name).join(", ")}
                    </p>
                  </div>
                  <Link href={`/order/${order.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-volt-600 hover:text-volt-700">
                    View order <ArrowRight className="size-3.5" />
                  </Link>
                </div>
                {order.trackingId && (
                  <p className="mt-3 rounded-lg bg-mist px-3 py-2 text-[11px] text-ink-500">
                    Tracking {order.trackingId} · {order.carrier}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
