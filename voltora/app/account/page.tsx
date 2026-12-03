"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell, Check, Heart, LifeBuoy, MapPin, Package, Plus, Save, ShieldAlert, Trash2, User,
} from "lucide-react";
import type { Address, Order } from "@/lib/types";
import { formatDate, formatINR } from "@/lib/format";
import { useStore, type Profile } from "@/components/providers";
import { useLocalJson, writeLocal } from "@/lib/local-store";
import { Badge, Button, ButtonLink, EmptyState, Skeleton, cn } from "@/components/ui";

const tabs = [
  { id: "overview", label: "Overview", icon: User },
  { id: "orders", label: "Orders", icon: Package },
  { id: "addresses", label: "Addresses", icon: MapPin },
  { id: "wishlist", label: "Wishlist", icon: Heart },
  { id: "profile", label: "Profile", icon: User },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "support", label: "Support", icon: LifeBuoy },
] as const;

type TabId = (typeof tabs)[number]["id"];

type Ticket = { id: string; subject: string; message: string; createdAt: string; status: "Open" | "Resolved" };

const NOTIFICATIONS_KEY = "voltora.account.notifications";
const TICKET_KEY = "voltora.tickets";

const defaultNotifications = { orders: true, priceDrops: true, newsletter: false, whatsapp: false, sms: true };
type NotificationPrefs = typeof defaultNotifications;
const EMPTY_TICKETS: Ticket[] = [];

export default function AccountPage() {
  const { profile, saveProfile, addresses, saveAddress, removeAddress, wishlist, myOrders, ready } = useStore();
  const [tab, setTab] = useState<TabId>("overview");
  const [draft, setDraft] = useState<Partial<Profile>>({});
  const form: Profile = { ...profile, ...draft };
  const [loadedOrders, setLoadedOrders] = useState<{ key: string; orders: Order[] } | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);

  const notifications = useLocalJson<NotificationPrefs>(NOTIFICATIONS_KEY, defaultNotifications);
  const tickets = useLocalJson<Ticket[]>(TICKET_KEY, EMPTY_TICKETS);
  const [ticketDraft, setTicketDraft] = useState({ subject: "", message: "" });
  const [addressDraft, setAddressDraft] = useState<Address>({
    fullName: "", phone: "", email: "", line1: "", line2: "", city: "", state: "", pincode: "", type: "Home",
  });

  const ordersKey = myOrders.slice(0, 5).join(",");

  useEffect(() => {
    if (!ready || !ordersKey) return;
    let cancelled = false;
    Promise.all(
      myOrders.slice(0, 5).map((id) =>
        fetch(`/api/orders/${id}`).then((res) => (res.ok ? res.json() : null)).catch(() => null)
      )
    )
      .then((results) => {
        if (cancelled) return;
        setLoadedOrders({
          key: ordersKey,
          orders: results.filter(Boolean).map((r) => (r as { order: Order }).order),
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [myOrders, ordersKey, ready]);

  const orders = myOrders.length === 0 ? [] : loadedOrders?.key === ordersKey ? loadedOrders.orders : null;
  const loadingOrders = orders === null;

  const persistNotifications = (next: NotificationPrefs) => {
    writeLocal<NotificationPrefs>(NOTIFICATIONS_KEY, next);
  };

  const saveTicket = () => {
    if (!ticketDraft.subject.trim() || !ticketDraft.message.trim()) return;
    const next: Ticket[] = [
      {
        id: `TKT-${Date.now().toString(36).toUpperCase().slice(-6)}`,
        subject: ticketDraft.subject,
        message: ticketDraft.message,
        createdAt: new Date().toISOString(),
        status: "Open",
      },
      ...tickets,
    ];
    writeLocal<Ticket[]>(TICKET_KEY, next);
    setTicketDraft({ subject: "", message: "" });
  };

  return (
    <div className="bg-mist/40 pb-16">
      <div className="wrap py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow text-gold-600">Your account</p>
            <h1 className="mt-1 font-display text-3xl font-semibold">
              {profile.name ? `Hello, ${profile.name.split(" ")[0]}` : "Hello there"}
            </h1>
            <p className="mt-1 text-sm text-ink-500">Manage orders, addresses and preferences in one place.</p>
          </div>
          <Badge tone="neutral">Demo session · stored on this device</Badge>
        </div>

        <div className="mt-5 flex items-start gap-2 rounded-xl border border-volt-100 bg-volt-50 px-4 py-3 text-[11px] leading-5 text-volt-800">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          Authentication is not connected in this build. Account data lives only in this browser; placing an order does
          not require signing in. Production should use a real identity provider with server-side sessions.
        </div>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[240px_1fr]">
          <nav aria-label="Account sections" className="no-scrollbar flex gap-1 overflow-x-auto rounded-2xl border border-line bg-white p-2 lg:flex-col">
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition lg:w-full",
                  tab === item.id ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-mist hover:text-ink-900"
                )}
              >
                <item.icon className="size-4" /> {item.label}
                {item.id === "wishlist" && wishlist.length > 0 && (
                  <span className={cn("ml-auto rounded-full px-1.5 py-0.5 text-[10px]", tab === item.id ? "bg-white/20" : "bg-mist text-ink-500")}>
                    {wishlist.length}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="space-y-4">
            {tab === "overview" && (
              <>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { label: "Orders placed", value: myOrders.length, href: "/orders" },
                    { label: "Saved products", value: wishlist.length, href: "/wishlist" },
                    { label: "Saved addresses", value: addresses.length, href: "/account" },
                  ].map((stat) => (
                    <div key={stat.label} className="rounded-2xl border border-line bg-white p-4">
                      <p className="text-3xl font-semibold text-ink-900">{stat.value}</p>
                      <p className="mt-1 text-xs text-ink-400">{stat.label}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-2xl border border-line bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold">Recent orders</h2>
                    <Link href="/orders" className="text-xs font-semibold text-volt-600">View all →</Link>
                  </div>
                  {loadingOrders ? (
                    <Skeleton className="mt-3 h-24" />
                  ) : orders.length === 0 ? (
                    <p className="mt-3 text-xs text-ink-400">No orders yet. Place a demo order to see tracking here.</p>
                  ) : (
                    <ul className="mt-3 divide-y divide-line">
                      {(orders ?? []).slice(0, 3).map((order) => (
                        <li key={order.id} className="flex items-center justify-between gap-3 py-2.5">
                          <div>
                            <p className="text-xs font-semibold text-ink-900">{order.id}</p>
                            <p className="text-[10px] text-ink-400">{formatDate(order.createdAt)} · {order.status}</p>
                          </div>
                          <p className="text-xs font-semibold">{formatINR(order.total)}</p>
                          <Link href={`/order/${order.id}`} className="text-[11px] font-semibold text-volt-600">Open</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}

            {tab === "orders" && (
              <div className="rounded-2xl border border-line bg-white p-5">
                <h2 className="text-sm font-semibold">Order history</h2>
                {myOrders.length === 0 ? (
                  <EmptyState
                    icon={<Package className="size-6" />}
                    title="No orders yet"
                    description="Once you place an order it appears here with live tracking, cancellation and return options."
                    action={<ButtonLink href="/search">Browse products</ButtonLink>}
                  />
                ) : (
                  <ul className="mt-3 divide-y divide-line">
                    {(orders ?? []).map((order) => (
                      <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <div>
                          <p className="text-sm font-semibold">{order.id}</p>
                          <p className="text-[11px] text-ink-400">
                            {formatDate(order.createdAt)} · {order.items.length}{" "}
                            {order.items.length === 1 ? "item" : "items"}
                          </p>
                        </div>
                        <Badge tone="neutral">{order.status}</Badge>
                        <p className="text-sm font-semibold">{formatINR(order.total)}</p>
                        <Link href={`/order/${order.id}`} className="text-xs font-semibold text-volt-600">Track →</Link>
                      </li>
                    ))}
                  </ul>
                )}
                <Link href="/orders" className="mt-3 inline-flex text-xs font-semibold text-volt-600">Open full order history →</Link>
              </div>
            )}

            {tab === "addresses" && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-line bg-white p-5">
                  <h2 className="text-sm font-semibold">Saved addresses</h2>
                  {addresses.length === 0 ? (
                    <p className="mt-2 text-xs text-ink-400">No saved addresses yet. Add one below — it will prefill checkout.</p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {addresses.map((address) => (
                        <li key={`${address.pincode}-${address.line1}`} className="flex items-start justify-between gap-3 rounded-xl border border-line p-3">
                          <div>
                            <p className="text-xs font-semibold">{address.fullName} <span className="ml-1 rounded bg-mist px-1.5 py-0.5 text-[9px] font-medium text-ink-500">{address.type}</span></p>
                            <p className="mt-1 text-[11px] leading-5 text-ink-500">
                              {address.line1}, {address.city}, {address.state} {address.pincode}<br />{address.phone}
                            </p>
                          </div>
                          <button type="button" onClick={() => removeAddress(address.pincode, address.line1)} aria-label="Remove address" className="rounded p-1.5 text-ink-400 hover:bg-danger-soft hover:text-danger">
                            <Trash2 className="size-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="rounded-2xl border border-line bg-white p-5">
                  <h2 className="text-sm font-semibold">Add an address</h2>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {([
                      ["fullName", "Full name"], ["phone", "Phone"], ["line1", "Flat / street"], ["line2", "Area (optional)"],
                      ["city", "City"], ["state", "State"], ["pincode", "PIN code"], ["email", "Email"],
                    ] as [keyof Address, string][]).map(([key, label]) => (
                      <input
                        key={key}
                        value={(addressDraft[key] as string) ?? ""}
                        onChange={(event) => setAddressDraft((current) => ({ ...current, [key]: event.target.value }))}
                        placeholder={label}
                        aria-label={label}
                        className="h-10 rounded-lg border border-line px-3 text-sm outline-none focus:border-volt-500"
                      />
                    ))}
                  </div>
                  <Button
                    className="mt-3"
                    size="sm"
                    onClick={() => {
                      if (!addressDraft.fullName || !/^\d{6}$/.test(addressDraft.pincode)) return;
                      saveAddress(addressDraft);
                      setAddressDraft({ fullName: "", phone: "", email: "", line1: "", line2: "", city: "", state: "", pincode: "", type: "Home" });
                    }}
                  >
                    <Plus className="size-4" /> Save address
                  </Button>
                </div>
              </div>
            )}

            {tab === "wishlist" && (
              <div className="rounded-2xl border border-line bg-white p-5">
                <h2 className="text-sm font-semibold">Wishlist</h2>
                {wishlist.length === 0 ? (
                  <p className="mt-2 text-xs text-ink-400">Nothing saved yet. Tap the heart on any product to keep it here.</p>
                ) : (
                  <p className="mt-2 text-xs text-ink-500">{wishlist.length} saved products.</p>
                )}
                <ButtonLink href="/wishlist" className="mt-3" size="sm">Open wishlist</ButtonLink>
              </div>
            )}

            {tab === "profile" && (
              <div className="rounded-2xl border border-line bg-white p-5">
                <h2 className="text-sm font-semibold">Profile details</h2>
                <p className="mt-1 text-[11px] text-ink-400">Used to prefill checkout. Stored only in this browser.</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {([["name", "Full name", "text"], ["email", "Email", "email"], ["phone", "Phone", "tel"]] as [keyof Profile, string, string][]).map(([key, label, type]) => (
                    <label key={key} className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                      {label}
                      <input
                        type={type}
                        value={form[key]}
                        onChange={(event) => setDraft((current) => ({ ...current, [key]: event.target.value }))}
                        className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm font-normal normal-case tracking-normal text-ink-900 outline-none focus:border-volt-500"
                      />
                    </label>
                  ))}
                </div>
                <Button
                  className="mt-3"
                  size="sm"
                  onClick={() => {
                    saveProfile(form);
                    setSavedFlash(true);
                    window.setTimeout(() => setSavedFlash(false), 2000);
                  }}
                >
                  {savedFlash ? <><Check className="size-4" /> Saved</> : <><Save className="size-4" /> Save profile</>}
                </Button>
              </div>
            )}

            {tab === "notifications" && (
              <div className="rounded-2xl border border-line bg-white p-5">
                <h2 className="text-sm font-semibold">Notification preferences</h2>
                <p className="mt-1 text-[11px] text-ink-400">We only contact you through channels you opt into. Demo build — nothing is sent.</p>
                <ul className="mt-4 space-y-3">
                  {([
                    ["orders", "Order updates", "Confirmation, dispatch and delivery alerts"],
                    ["priceDrops", "Price drop alerts", "When a wishlist item falls in price"],
                    ["newsletter", "The Ashutosh Electronics list", "One email a week with launches and offers"],
                    ["sms", "SMS alerts", "Delivery-day notifications"],
                    ["whatsapp", "WhatsApp updates", "Requires an authorised WhatsApp Business sender"],
                  ] as [keyof typeof notifications, string, string][]).map(([key, title, copy]) => (
                    <li key={key} className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-ink-900">{title}</p>
                        <p className="text-[11px] text-ink-400">{copy}</p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={notifications[key]}
                        aria-label={title}
                        onClick={() => persistNotifications({ ...notifications, [key]: !notifications[key] })}
                        className={cn(
                          "relative h-6 w-11 shrink-0 rounded-full transition",
                          notifications[key] ? "bg-ink-900" : "bg-line"
                        )}
                      >
                        <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition", notifications[key] ? "left-5.5" : "left-0.5")} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {tab === "support" && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-line bg-white p-5">
                  <h2 className="text-sm font-semibold">Raise a support ticket</h2>
                  <p className="mt-1 text-[11px] text-ink-400">Demo build: tickets are saved on this device and not sent to a helpdesk.</p>
                  <div className="mt-3 space-y-2">
                    <input
                      value={ticketDraft.subject}
                      onChange={(event) => setTicketDraft((current) => ({ ...current, subject: event.target.value }))}
                      placeholder="Subject (e.g. delivery date for VLT-…)"
                      aria-label="Ticket subject"
                      className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-volt-500"
                    />
                    <textarea
                      value={ticketDraft.message}
                      onChange={(event) => setTicketDraft((current) => ({ ...current, message: event.target.value }))}
                      placeholder="Describe the issue"
                      aria-label="Ticket message"
                      rows={3}
                      className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-volt-500"
                    />
                    <Button size="sm" onClick={saveTicket}>Submit ticket</Button>
                  </div>
                </div>
                <div className="rounded-2xl border border-line bg-white p-5">
                  <h2 className="text-sm font-semibold">Your tickets</h2>
                  {tickets.length === 0 ? (
                    <p className="mt-2 text-xs text-ink-400">No tickets raised.</p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {tickets.map((ticket) => (
                        <li key={ticket.id} className="rounded-xl border border-line p-3">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold">{ticket.subject}</p>
                            <Badge tone="gold">{ticket.status}</Badge>
                          </div>
                          <p className="mt-1 text-[11px] text-ink-500">{ticket.message}</p>
                          <p className="mt-1 text-[10px] text-ink-400">{ticket.id} · {formatDate(ticket.createdAt)}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
