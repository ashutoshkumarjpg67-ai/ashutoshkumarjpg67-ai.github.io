"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle, ArrowUpRight, BarChart3, Check, ChevronDown, Clock, CreditCard, Loader2,
  RefreshCw, ShieldAlert, ShoppingBag, TicketPercent, TrendingUp, Users, Warehouse,
} from "lucide-react";
import type { Coupon, Order, OrderStatus } from "@/lib/types";
import type { InventoryItem, StockMovement } from "@/lib/store";
import { formatDate, formatINR, relativeTime } from "@/lib/format";
import { Badge, Button, Skeleton, cn } from "@/components/ui";

type Customer = { name: string; email: string; city: string; orders: number; spend: number; joined: string };

type Summary = {
  demo: boolean;
  stats: {
    revenue: number;
    orders: number;
    customers: number;
    aov: number;
    lowStock: InventoryItem[];
    byDay: { date: string; revenue: number; orders: number }[];
    statusCounts: Record<string, number>;
    topProducts: { name: string; units: number; revenue: number }[];
    modelledConversion: number;
  };
  orders: Order[];
  customers: Customer[];
  inventory: InventoryItem[];
  movements: StockMovement[];
  coupons: Coupon[];
};

const tabs = [
  { id: "overview", label: "Overview", icon: BarChart3 },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "inventory", label: "Inventory", icon: Warehouse },
  { id: "customers", label: "Customers", icon: Users },
  { id: "marketing", label: "Marketing", icon: TicketPercent },
] as const;

type TabId = (typeof tabs)[number]["id"];

const allStatuses: OrderStatus[] = [
  "Pending", "Confirmed", "Processing", "Packed", "Shipped",
  "Out for delivery", "Delivered", "Cancelled", "Returned", "Refunded",
];

export default function AdminPage() {
  const router = useRouter();
  const [data, setData] = useState<Summary | null>(null);
  const [tab, setTab] = useState<TabId>("overview");
  const [refreshToken, setRefreshToken] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [flash, setFlash] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [adjusting, setAdjusting] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/summary", { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Could not load the dashboard.");
        if (!cancelled) setData(json as Summary);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setFlash({ kind: "error", text: error instanceof Error ? error.message : "Could not load the dashboard." });
        }
      })
      .finally(() => {
        if (!cancelled) setRefreshing(false);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshToken]);

  const loading = !data;
  const load = useCallback(() => {
    setRefreshing(true);
    setRefreshToken((token) => token + 1);
  }, []);

  const maxRevenue = useMemo(() => {
    if (!data) return 0;
    return Math.max(1, ...data.stats.byDay.map((day) => day.revenue));
  }, [data]);

  const updateStatus = async (order: Order, status: OrderStatus) => {
    if (order.status === status) return;
    setBusyId(order.id);
    setFlash(null);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not update the order.");
      setFlash({ kind: "ok", text: `${order.id} moved to ${status}.` });
      load();
      router.refresh();
    } catch (error) {
      setFlash({ kind: "error", text: error instanceof Error ? error.message : "Could not update the order." });
    } finally {
      setBusyId(null);
    }
  };

  const adjust = async (item: InventoryItem) => {
    const raw = adjusting[item.slug];
    const delta = Number(raw);
    if (!Number.isInteger(delta) || delta === 0) {
      setFlash({ kind: "error", text: "Enter a non-zero whole number to adjust stock." });
      return;
    }
    setBusyId(item.slug);
    setFlash(null);
    try {
      const res = await fetch("/api/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: item.slug, delta, reason: "Admin adjustment (demo)" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not adjust stock.");
      setAdjusting((current) => ({ ...current, [item.slug]: "" }));
      setFlash({ kind: "ok", text: `${item.name}: stock ${delta > 0 ? "+" : ""}${delta} recorded.` });
      load();
    } catch (error) {
      setFlash({ kind: "error", text: error instanceof Error ? error.message : "Could not adjust stock." });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="bg-mist/40 pb-16">
      <div className="wrap py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow text-gold-600">Operations</p>
            <h1 className="mt-1 font-display text-3xl font-semibold">Admin dashboard</h1>
            <p className="mt-1 text-sm text-ink-500">
              Revenue, fulfilment and stock state in one place. Data is a demo dataset held in server memory.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="danger"><ShieldAlert className="size-3" /> No auth configured</Badge>
            <Button variant="outline" size="sm" onClick={load} disabled={refreshing}>
              <RefreshCw className={cn("size-3.5", refreshing && "animate-spin")} /> Refresh
            </Button>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-[11px] leading-5 text-danger">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          This console is unprotected in the demo build. Before production: put it behind staff SSO, enforce role-based
          access control (admin, operations, support) and write an audit log for every order and stock mutation.
        </div>

        {flash && (
          <p className={cn("mt-3 flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium", flash.kind === "ok" ? "bg-success-soft text-success" : "bg-danger-soft text-danger")}>
            {flash.kind === "ok" ? <Check className="size-3.5" /> : <AlertTriangle className="size-3.5" />} {flash.text}
          </p>
        )}

        <div className="no-scrollbar mt-5 flex gap-1 overflow-x-auto rounded-2xl border border-line bg-white p-2">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition",
                tab === item.id ? "bg-ink-900 text-white" : "text-ink-500 hover:bg-mist hover:text-ink-900"
              )}
            >
              <item.icon className="size-3.5" /> {item.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mt-5 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}
            </div>
            <Skeleton className="h-64" />
          </div>
        ) : !data ? (
          <p className="mt-6 rounded-xl border border-line bg-white p-6 text-sm text-ink-500">
            Dashboard data could not be loaded. Refresh to try again.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {tab === "overview" && (
              <>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: "Revenue (billable orders)", value: formatINR(data.stats.revenue), icon: TrendingUp, tone: "text-success" },
                    { label: "Orders", value: String(data.stats.orders), icon: ShoppingBag, tone: "text-volt-600" },
                    { label: "Customers", value: String(data.stats.customers), icon: Users, tone: "text-gold-600" },
                    { label: "Average order value", value: formatINR(data.stats.aov), icon: CreditCard, tone: "text-ink-700" },
                  ].map((kpi) => (
                    <div key={kpi.label} className="rounded-2xl border border-line bg-white p-5">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">{kpi.label}</p>
                        <kpi.icon className={cn("size-4", kpi.tone)} />
                      </div>
                      <p className="mt-2 font-display text-2xl font-semibold text-ink-900">{kpi.value}</p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
                  <div className="rounded-2xl border border-line bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-sm font-semibold">Revenue, last 14 days</h2>
                      <p className="text-[10px] text-ink-400">Billable orders only · cancelled and refunded excluded</p>
                    </div>
                    <div className="mt-5 flex h-44 items-end gap-1.5" role="img" aria-label="Daily revenue for the last 14 days">
                      {data.stats.byDay.map((day) => (
                        <div key={day.date} className="group relative flex flex-1 flex-col items-center gap-1.5">
                          <div className="relative flex h-36 w-full items-end">
                            <div
                              className="w-full rounded-t bg-gradient-to-t from-ink-900 to-volt-600 transition group-hover:from-ink-950 group-hover:to-volt-500"
                              style={{ height: `${Math.max(3, Math.round((day.revenue / maxRevenue) * 100))}%` }}
                              title={`${formatDate(day.date)} · ${formatINR(day.revenue)} · ${day.orders} orders`}
                            />
                          </div>
                          <span className="text-[8px] text-ink-400">{new Date(day.date).getDate()}</span>
                        </div>
                      ))}
                    </div>
                    <p className="mt-2 text-[10px] text-ink-400">
                      Peak day {formatINR(maxRevenue)} · modelled conversion {data.stats.modelledConversion}% of a demo
                      4,200-session baseline (illustrative).
                    </p>
                  </div>

                  <div className="rounded-2xl border border-line bg-white p-5">
                    <h2 className="text-sm font-semibold">Top products by revenue</h2>
                    <ul className="mt-3 space-y-2.5">
                      {data.stats.topProducts.map((product, index) => (
                        <li key={product.name}>
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="flex min-w-0 items-center gap-1.5">
                              <span className="flex size-4 items-center justify-center rounded bg-mist text-[9px] font-bold text-ink-500">{index + 1}</span>
                              <span className="truncate font-medium text-ink-800">{product.name}</span>
                            </span>
                            <span className="shrink-0 font-semibold text-ink-900">{formatINR(product.revenue)}</span>
                          </div>
                          <div className="mt-1 h-1 overflow-hidden rounded-full bg-line">
                            <div
                              className="h-full rounded-full bg-gold-500"
                              style={{ width: `${Math.max(6, (product.revenue / (data.stats.topProducts[0]?.revenue || 1)) * 100)}%` }}
                            />
                          </div>
                          <p className="mt-0.5 text-[9px] text-ink-400">{product.units} {product.units === 1 ? "unit" : "units"}</p>
                        </li>
                      ))}
                      {data.stats.topProducts.length === 0 && <li className="text-xs text-ink-400">No sales yet.</li>}
                    </ul>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="rounded-2xl border border-line bg-white p-5">
                    <div className="flex items-center justify-between">
                      <h2 className="flex items-center gap-1.5 text-sm font-semibold"><AlertTriangle className="size-4 text-gold-600" /> Low stock</h2>
                      <button type="button" onClick={() => setTab("inventory")} className="text-[11px] font-semibold text-volt-600">Manage →</button>
                    </div>
                    {data.stats.lowStock.length === 0 ? (
                      <p className="mt-3 text-xs text-success">Everything is above its reorder level.</p>
                    ) : (
                      <ul className="mt-3 divide-y divide-line">
                        {data.stats.lowStock.slice(0, 5).map((item) => (
                          <li key={item.slug} className="flex items-center justify-between gap-2 py-2 text-xs">
                            <span className="truncate text-ink-700">{item.name}</span>
                            <Badge tone={item.stock === 0 ? "danger" : "gold"}>{item.stock === 0 ? "Out of stock" : `${item.stock} left`}</Badge>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="rounded-2xl border border-line bg-white p-5">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold">Recent stock movements</h2>
                      <Link href="#inventory" className="text-[11px] font-semibold text-volt-600">Inventory →</Link>
                    </div>
                    <ul className="mt-3 space-y-2">
                      {data.movements.slice(0, 6).map((movement) => (
                        <li key={`${movement.id}-${movement.at}`} className="flex items-start justify-between gap-2 text-[11px]">
                          <span className="min-w-0">
                            <span className="block truncate font-medium text-ink-700">{movement.name}</span>
                            <span className="block truncate text-[10px] text-ink-400">{movement.reason} · {relativeTime(movement.at)}</span>
                          </span>
                          <span className={cn("shrink-0 font-semibold", movement.delta > 0 ? "text-success" : "text-danger")}>
                            {movement.delta > 0 ? "+" : ""}{movement.delta}
                          </span>
                        </li>
                      ))}
                      {data.movements.length === 0 && <li className="text-xs text-ink-400">No movements recorded yet.</li>}
                    </ul>
                  </div>
                </div>
              </>
            )}

            {tab === "orders" && (
              <div className="overflow-hidden rounded-2xl border border-line bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-4">
                  <h2 className="text-sm font-semibold">Recent orders</h2>
                  <p className="text-[10px] text-ink-400">Status changes are validated server-side against the fulfilment rules.</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-xs">
                    <thead className="bg-mist/60 text-[10px] uppercase tracking-wider text-ink-400">
                      <tr>
                        <th scope="col" className="px-4 py-2.5 font-semibold">Order</th>
                        <th scope="col" className="px-4 py-2.5 font-semibold">Customer</th>
                        <th scope="col" className="px-4 py-2.5 font-semibold">Placed</th>
                        <th scope="col" className="px-4 py-2.5 font-semibold">Total</th>
                        <th scope="col" className="px-4 py-2.5 font-semibold">Payment</th>
                        <th scope="col" className="px-4 py-2.5 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {data.orders.map((order) => (
                        <tr key={order.id} className="hover:bg-mist/30">
                          <td className="px-4 py-3">
                            <Link href={`/order/${order.id}`} className="font-semibold text-ink-900 hover:text-volt-600">{order.id}</Link>
                            <p className="mt-0.5 text-[10px] text-ink-400">{order.items.length} item(s) · {order.items[0]?.name ?? ""}</p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-ink-800">{order.customerName}</p>
                            <p className="text-[10px] text-ink-400">{order.address.city} · {order.address.pincode}</p>
                          </td>
                          <td className="px-4 py-3 text-ink-500">{formatDate(order.createdAt)}</td>
                          <td className="px-4 py-3 font-semibold text-ink-900">{formatINR(order.total)}</td>
                          <td className="px-4 py-3">
                            <Badge tone={order.paymentStatus === "Paid" ? "success" : order.paymentStatus === "Refunded" ? "blue" : "neutral"}>
                              {order.paymentStatus}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <label className="relative inline-flex items-center">
                              <span className="sr-only">Status for {order.id}</span>
                              <select
                                value={order.status}
                                disabled={busyId === order.id}
                                onChange={(event) => void updateStatus(order, event.target.value as OrderStatus)}
                                className="h-8 appearance-none rounded-lg border border-line bg-white pl-2.5 pr-7 text-[11px] font-medium text-ink-800 outline-none focus:border-volt-500 disabled:opacity-50"
                              >
                                {allStatuses.map((status) => (
                                  <option key={status} value={status}>{status}</option>
                                ))}
                              </select>
                              {busyId === order.id ? (
                                <Loader2 className="pointer-events-none absolute right-2 size-3 animate-spin text-ink-400" />
                              ) : (
                                <ChevronDown className="pointer-events-none absolute right-2 size-3 text-ink-400" />
                              )}
                            </label>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {data.orders.length === 0 && (
                  <p className="p-6 text-sm text-ink-400">No orders yet. Place a demo order from the storefront.</p>
                )}
              </div>
            )}

            {tab === "inventory" && (
              <div id="inventory" className="overflow-hidden rounded-2xl border border-line bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-4">
                  <h2 className="text-sm font-semibold">Inventory by SKU</h2>
                  <p className="text-[10px] text-ink-400">Adjustments write a movement record and update stock atomically in memory.</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-xs">
                    <thead className="bg-mist/60 text-[10px] uppercase tracking-wider text-ink-400">
                      <tr>
                        <th scope="col" className="px-4 py-2.5 font-semibold">Product</th>
                        <th scope="col" className="px-4 py-2.5 font-semibold">Warehouses</th>
                        <th scope="col" className="px-4 py-2.5 font-semibold">Stock</th>
                        <th scope="col" className="px-4 py-2.5 font-semibold">Reorder at</th>
                        <th scope="col" className="px-4 py-2.5 font-semibold">Adjust</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {data.inventory.map((item) => (
                        <tr key={item.slug} className="hover:bg-mist/30">
                          <td className="px-4 py-3">
                            <Link href={`/p/${item.slug}`} className="font-medium text-ink-900 hover:text-volt-600">{item.name}</Link>
                            <p className="text-[10px] text-ink-400">{item.brand} · {item.category}</p>
                          </td>
                          <td className="px-4 py-3 text-[10px] leading-5 text-ink-500">
                            {item.warehouses.map((warehouse) => (
                              <span key={warehouse.name} className="block">{warehouse.name}: {warehouse.qty}</span>
                            ))}
                          </td>
                          <td className="px-4 py-3">
                            <span className={cn("font-semibold", item.stock === 0 ? "text-danger" : item.stock <= item.reorderLevel ? "text-gold-600" : "text-ink-900")}>
                              {item.stock}
                            </span>
                            {item.stock <= item.reorderLevel && (
                              <p className="text-[9px] text-gold-600">{item.stock === 0 ? "Out of stock" : "Low stock"}</p>
                            )}
                          </td>
                          <td className="px-4 py-3 text-ink-500">{item.reorderLevel}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              <input
                                value={adjusting[item.slug] ?? ""}
                                onChange={(event) => setAdjusting((current) => ({ ...current, [item.slug]: event.target.value.replace(/[^\d-]/g, "") }))}
                                placeholder="+/-"
                                aria-label={`Stock adjustment for ${item.name}`}
                                className="h-8 w-16 rounded-lg border border-line px-2 text-[11px] outline-none focus:border-volt-500 hide-spin"
                              />
                              <button
                                type="button"
                                disabled={busyId === item.slug}
                                onClick={() => void adjust(item)}
                                className="inline-flex h-8 items-center gap-1 rounded-lg bg-ink-900 px-2.5 text-[10px] font-semibold text-white hover:bg-ink-800 disabled:opacity-50"
                              >
                                {busyId === item.slug ? <Loader2 className="size-3 animate-spin" /> : "Apply"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "customers" && (
              <div className="overflow-hidden rounded-2xl border border-line bg-white">
                <div className="border-b border-line p-4">
                  <h2 className="text-sm font-semibold">Customers</h2>
                  <p className="mt-0.5 text-[10px] text-ink-400">Grouped by the email used at checkout across demo orders.</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left text-xs">
                    <thead className="bg-mist/60 text-[10px] uppercase tracking-wider text-ink-400">
                      <tr>
                        <th scope="col" className="px-4 py-2.5 font-semibold">Customer</th>
                        <th scope="col" className="px-4 py-2.5 font-semibold">City</th>
                        <th scope="col" className="px-4 py-2.5 font-semibold">Orders</th>
                        <th scope="col" className="px-4 py-2.5 font-semibold">Lifetime value</th>
                        <th scope="col" className="px-4 py-2.5 font-semibold">First order</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {data.customers.map((customer) => (
                        <tr key={customer.email} className="hover:bg-mist/30">
                          <td className="px-4 py-3">
                            <p className="font-medium text-ink-900">{customer.name}</p>
                            <p className="text-[10px] text-ink-400">{customer.email}</p>
                          </td>
                          <td className="px-4 py-3 text-ink-500">{customer.city}</td>
                          <td className="px-4 py-3 font-semibold">{customer.orders}</td>
                          <td className="px-4 py-3 font-semibold">{formatINR(customer.spend)}</td>
                          <td className="px-4 py-3 text-ink-500">{formatDate(customer.joined)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {data.customers.length === 0 && <p className="p-6 text-sm text-ink-400">No customers yet.</p>}
              </div>
            )}

            {tab === "marketing" && (
              <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
                <div className="overflow-hidden rounded-2xl border border-line bg-white">
                  <div className="border-b border-line p-4">
                    <h2 className="text-sm font-semibold">Coupons</h2>
                    <p className="mt-0.5 text-[10px] text-ink-400">Codes are validated server-side on cart and checkout.</p>
                  </div>
                  <ul className="divide-y divide-line">
                    {data.coupons.map((coupon) => (
                      <li key={coupon.code} className="flex flex-wrap items-start justify-between gap-2 p-4">
                        <div>
                          <p className="flex items-center gap-2 text-xs font-semibold text-ink-900">
                            {coupon.code}
                            <Badge tone={coupon.active ? "success" : "neutral"}>{coupon.active ? "Active" : "Paused"}</Badge>
                          </p>
                          <p className="mt-1 text-[11px] text-ink-500">{coupon.description}</p>
                        </div>
                        <div className="text-right text-[10px] text-ink-400">
                          <p>Min order {formatINR(coupon.minOrder)}</p>
                          <p>{coupon.type === "percent" ? `${coupon.value}%` : formatINR(coupon.value)} off</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-4">
                  <div className="rounded-2xl border border-line bg-white p-5">
                    <h2 className="flex items-center gap-1.5 text-sm font-semibold"><ShoppingBag className="size-4 text-volt-600" /> Order status mix</h2>
                    <ul className="mt-3 space-y-2">
                      {Object.entries(data.stats.statusCounts).map(([status, count]) => (
                        <li key={status} className="flex items-center gap-2 text-[11px]">
                          <span className="w-32 shrink-0 text-ink-500">{status}</span>
                          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                            <span className="block h-full rounded-full bg-ink-900" style={{ width: `${Math.min(100, (count / data.stats.orders) * 100)}%` }} />
                          </span>
                          <span className="w-5 text-right font-semibold text-ink-900">{count}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-2xl border border-line bg-mist p-5 text-[11px] leading-5 text-ink-500">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-900"><Clock className="size-3.5" /> Automation roadmap</p>
                    <p className="mt-1.5">
                      Abandoned-cart reminders, back-in-stock alerts and price-drop notifications need a scheduled job
                      queue plus an email/SMS provider. Notification preferences are already captured on the storefront,
                      so the architecture is ready to respect them.
                    </p>
                    <p className="mt-1.5 flex items-center gap-1 text-ink-600">
                      <ArrowUpRight className="size-3.5" /> Consent-first sending is required before enabling any of these.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
