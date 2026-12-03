"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft, ArrowRight, BadgeCheck, Banknote, Building2, CreditCard, Info, Loader2,
  Lock, MapPin, PackageCheck, ShieldCheck, Smartphone, TicketPercent, Truck, Wallet,
} from "lucide-react";
import type { Address, PaymentMethod } from "@/lib/types";
import { COD_FEE, EXPRESS_SHIPPING, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING, paymentLabels } from "@/lib/constants";
import { formatINR } from "@/lib/format";
import { useStore, useToast } from "@/components/providers";
import { writeLocal } from "@/lib/local-store";
import { Button, ButtonLink, EmptyState, Skeleton, cn } from "@/components/ui";

const steps = ["Delivery address", "Shipping & invoice", "Payment", "Review"] as const;

const emptyAddress: Address = {
  fullName: "",
  phone: "",
  email: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
  type: "Home",
};

const paymentIcons: Record<PaymentMethod, typeof CreditCard> = {
  upi: Smartphone,
  card: CreditCard,
  netbanking: Banknote,
  wallet: Wallet,
  emi: TicketPercent,
  cod: PackageCheck,
};

export function CheckoutClient() {
  const router = useRouter();
  const params = useSearchParams();
  const { push } = useToast();
  const { cart, ready, cartSubtotal, cartMrp, clearCart, rememberOrder, addresses, profile, saveAddress } = useStore();
  const [step, setStep] = useState(0);
  const [addressDraft, setAddressDraft] = useState<Address | null>(null);
  const [pinStatus, setPinStatus] = useState<{ state: "idle" | "checking" | "ok" | "error"; text?: string; express?: string }>({ state: "idle" });
  const [speed, setSpeed] = useState<"standard" | "express">("standard");
  const [invoice, setInvoice] = useState({ business: false, companyName: "", gstin: "" });
  const [payment, setPayment] = useState<PaymentMethod>("upi");
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [placing, setPlacing] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const address: Address =
    addressDraft ??
    addresses[0] ?? {
      ...emptyAddress,
      fullName: profile.name,
      email: profile.email,
      phone: profile.phone,
    };

  const setAddress = (next: Address | ((current: Address) => Address)) => {
    setAddressDraft((current) =>
      typeof next === "function" ? next(current ?? address) : next
    );
  };

  const code = params.get("coupon");

  useEffect(() => {
    if (!code || cart.length === 0) return;
    let cancelled = false;
    fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, subtotal: cartSubtotal }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.ok) setCoupon({ code: data.code, discount: data.discount });
        else setCouponError(data.error ?? "Coupon could not be applied.");
      })
      .catch(() => setCouponError("Coupon could not be validated."));
    return () => {
      cancelled = true;
    };
  }, [code, cart.length, cartSubtotal]);

  const shipping = useMemo(() => {
    if (speed === "express") return EXPRESS_SHIPPING;
    return cartSubtotal - (coupon?.discount ?? 0) >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
  }, [speed, cartSubtotal, coupon]);

  const codFee = payment === "cod" ? COD_FEE : 0;
  const total = Math.max(0, cartSubtotal - (coupon?.discount ?? 0) + shipping + codFee);
  const gst = Math.round((total * 18) / 118);
  const itemCount = cart.reduce((s, l) => s + l.qty, 0);

  const update = (key: keyof Address, value: string) => {
    setAddress((current) => ({ ...current, [key]: value }));
    setErrors([]);
  };

  const checkPin = async () => {
    if (!/^\d{6}$/.test(address.pincode)) {
      setPinStatus({ state: "error", text: "Enter a 6-digit PIN code first." });
      return;
    }
    setPinStatus({ state: "checking" });
    try {
      const res = await fetch(`/api/serviceability?pincode=${address.pincode}`);
      const data = await res.json();
      if (data.ok) {
        setPinStatus({ state: "ok", text: data.message, express: data.expressDate });
        writeLocal<string>("voltora.pincode", address.pincode);
      } else {
        setPinStatus({ state: "error", text: data.error ?? data.message ?? "Not serviceable." });
      }
    } catch {
      setPinStatus({ state: "error", text: "Could not verify this PIN code." });
    }
  };

  const validateAddress = () => {
    const next: string[] = [];
    if (!address.fullName.trim()) next.push("Enter the recipient's full name.");
    if (!/^\d{10}$/.test(address.phone.replace(/\D/g, ""))) next.push("Enter a valid 10-digit mobile number.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address.email)) next.push("Enter a valid email for the invoice.");
    if (!address.line1.trim()) next.push("Enter the flat, house number and street.");
    if (!address.city.trim()) next.push("Enter the city.");
    if (!address.state.trim()) next.push("Enter the state.");
    if (!/^\d{6}$/.test(address.pincode)) next.push("PIN code must be 6 digits.");
    if (pinStatus.state === "error") next.push("We cannot deliver to this PIN code.");
    setErrors(next);
    if (next.length === 0) {
      saveAddress(address);
      setStep(1);
    }
  };

  const validateInvoice = () => {
    if (invoice.business) {
      const next: string[] = [];
      if (!invoice.companyName.trim()) next.push("Enter the registered business name.");
      if (!/^[0-9A-Z]{15}$/.test(invoice.gstin.trim().toUpperCase())) next.push("GSTIN must be 15 characters.");
      setErrors(next);
      if (next.length) return;
    }
    setErrors([]);
    setStep(2);
  };

  const placeOrder = async () => {
    if (!accepted) {
      setErrors(["Please accept the terms and the return policy."]);
      return;
    }
    setPlacing(true);
    setErrors([]);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((line) => ({ slug: line.slug, qty: line.qty, color: line.color, storage: line.storage })),
          address: {
            ...address,
            companyName: invoice.business ? invoice.companyName : undefined,
            gstin: invoice.business ? invoice.gstin.toUpperCase() : undefined,
          },
          paymentMethod: payment,
          couponCode: coupon?.code,
          delivery: speed,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "We could not place the order.");
      clearCart();
      rememberOrder(data.order.id);
      push(`Order ${data.order.id} confirmed`, "success");
      router.push(`/order/${data.order.id}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong.";
      setErrors([message]);
      push(message, "error");
      setPlacing(false);
    }
  };

  if (!ready) {
    return (
      <div className="wrap py-10">
        <Skeleton className="h-8 w-56" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          <Skeleton className="h-96" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="wrap py-16">
        <EmptyState
          icon={<PackageCheck className="size-6" />}
          title="Nothing to check out"
          description="Your cart is empty — add a product and come back. Stock and pricing are validated again when you place the order."
          action={<ButtonLink href="/search">Browse products</ButtonLink>}
        />
      </div>
    );
  }

  return (
    <div className="bg-mist/40 pb-16">
      <div className="wrap py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Link href="/cart" className="inline-flex items-center gap-1 text-xs font-medium text-ink-500 hover:text-ink-900">
              <ArrowLeft className="size-3.5" /> Back to cart
            </Link>
            <h1 className="mt-1 font-display text-3xl font-semibold">Secure checkout</h1>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-ink-500">
            <Lock className="size-3.5 text-volt-600" /> Server-validated stock · no card data stored
          </p>
        </div>

        <ol className="mt-6 grid grid-cols-4 gap-2">
          {steps.map((label, index) => (
            <li key={label} className="flex flex-col gap-1.5">
              <span className={cn("h-1 rounded-full", index <= step ? "bg-ink-900" : "bg-line")} />
              <span className={cn("text-[10px] font-semibold uppercase tracking-wider sm:text-[11px]", index <= step ? "text-ink-900" : "text-ink-400")}>
                {index + 1}. {label}
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {step === 0 && (
              <section className="rounded-2xl border border-line bg-white p-5">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-sm font-semibold"><MapPin className="size-4 text-volt-600" /> Delivery address</h2>
                  {addresses.length > 0 && (
                    <select
                      aria-label="Use a saved address"
                      onChange={(event) => {
                        const chosen = addresses[Number(event.target.value)];
                        if (chosen) setAddress(chosen);
                      }}
                      className="h-8 rounded-lg border border-line px-2 text-xs"
                      defaultValue=""
                    >
                      <option value="">Saved addresses</option>
                      {addresses.map((saved, index) => (
                        <option key={`${saved.pincode}-${index}`} value={index}>
                          {saved.fullName} · {saved.pincode}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <Field label="Full name" value={address.fullName} onChange={(v) => update("fullName", v)} required autoComplete="name" />
                  <Field label="Mobile number" value={address.phone} onChange={(v) => update("phone", v.replace(/[^\d+ ]/g, "").slice(0, 13))} required inputMode="tel" autoComplete="tel" />
                  <Field label="Email for invoice" value={address.email} onChange={(v) => update("email", v)} required type="email" className="sm:col-span-2" autoComplete="email" />
                  <Field label="Flat, house no., street" value={address.line1} onChange={(v) => update("line1", v)} required className="sm:col-span-2" autoComplete="address-line1" />
                  <Field label="Area, landmark (optional)" value={address.line2 ?? ""} onChange={(v) => update("line2", v)} className="sm:col-span-2" autoComplete="address-line2" />
                  <Field label="City" value={address.city} onChange={(v) => update("city", v)} required autoComplete="address-level2" />
                  <Field label="State" value={address.state} onChange={(v) => update("state", v)} required autoComplete="address-level1" />
                  <div>
                    <label htmlFor="pincode" className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                      PIN code <span className="text-danger">*</span>
                    </label>
                    <div className="mt-1 flex gap-2">
                      <input
                        id="pincode"
                        value={address.pincode}
                        onChange={(event) => {
                          update("pincode", event.target.value.replace(/\D/g, "").slice(0, 6));
                          setPinStatus({ state: "idle" });
                        }}
                        inputMode="numeric"
                        autoComplete="postal-code"
                        className="h-10 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-volt-500 focus:ring-4 focus:ring-volt-500/10"
                      />
                      <Button size="sm" variant="subtle" onClick={checkPin} className="h-10 shrink-0">
                        {pinStatus.state === "checking" ? <Loader2 className="size-4 animate-spin" /> : "Check"}
                      </Button>
                    </div>
                    {pinStatus.state === "ok" && <p className="mt-1 text-[11px] text-success">{pinStatus.text}</p>}
                    {pinStatus.state === "error" && <p className="mt-1 text-[11px] text-danger">{pinStatus.text}</p>}
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">Address type</p>
                    <div className="mt-1 flex gap-1.5">
                      {(["Home", "Work", "Other"] as const).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => update("type", type)}
                          className={cn(
                            "h-10 flex-1 rounded-lg border text-xs font-medium transition",
                            address.type === type ? "border-ink-900 bg-ink-900 text-white" : "border-line text-ink-600 hover:border-ink-400"
                          )}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                {errors.length > 0 && (
                  <ul className="mt-3 space-y-1 rounded-lg bg-danger-soft px-3 py-2 text-[11px] text-danger">
                    {errors.map((error) => <li key={error}>• {error}</li>)}
                  </ul>
                )}
                <Button onClick={validateAddress} className="mt-4 w-full sm:w-auto">
                  Continue to shipping <ArrowRight className="size-4" />
                </Button>
              </section>
            )}

            {step === 1 && (
              <section className="rounded-2xl border border-line bg-white p-5">
                <h2 className="flex items-center gap-2 text-sm font-semibold"><Truck className="size-4 text-volt-600" /> Shipping & invoice</h2>
                <div className="mt-4 space-y-2">
                  {[
                    { value: "standard" as const, title: "Standard delivery", copy: "3–5 business days · free above ₹999", price: cartSubtotal - (coupon?.discount ?? 0) >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING },
                    { value: "express" as const, title: "Express delivery", copy: "Next business day where available", price: EXPRESS_SHIPPING },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition",
                        speed === option.value ? "border-ink-900 bg-mist/50" : "border-line hover:border-ink-300"
                      )}
                    >
                      <input
                        type="radio"
                        name="speed"
                        checked={speed === option.value}
                        onChange={() => setSpeed(option.value)}
                        className="size-4 accent-ink-900"
                      />
                      <span className="flex-1">
                        <span className="block text-sm font-semibold text-ink-900">{option.title}</span>
                        <span className="block text-[11px] text-ink-400">{option.copy}</span>
                      </span>
                      <span className="text-sm font-semibold">{option.price === 0 ? "Free" : formatINR(option.price)}</span>
                    </label>
                  ))}
                </div>

                <div className="mt-5 rounded-xl border border-line p-4">
                  <label className="flex cursor-pointer items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={invoice.business}
                      onChange={(event) => setInvoice((current) => ({ ...current, business: event.target.checked }))}
                      className="mt-0.5 size-4 accent-ink-900"
                    />
                    <span>
                      <span className="flex items-center gap-1.5 text-sm font-medium text-ink-900">
                        <Building2 className="size-4 text-ink-400" /> Need a GST invoice?
                      </span>
                      <span className="mt-0.5 block text-[11px] text-ink-400">
                        Enter your registered business details. The invoice is issued in the business name.
                      </span>
                    </span>
                  </label>
                  {invoice.business && (
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <Field label="Registered business name" value={invoice.companyName} onChange={(v) => setInvoice((c) => ({ ...c, companyName: v }))} />
                      <Field label="GSTIN" value={invoice.gstin} onChange={(v) => setInvoice((c) => ({ ...c, gstin: v.toUpperCase().slice(0, 15) }))} />
                    </div>
                  )}
                </div>

                {errors.length > 0 && (
                  <ul className="mt-3 space-y-1 rounded-lg bg-danger-soft px-3 py-2 text-[11px] text-danger">
                    {errors.map((error) => <li key={error}>• {error}</li>)}
                  </ul>
                )}
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" onClick={() => setStep(0)}>
                    <ArrowLeft className="size-4" /> Back
                  </Button>
                  <Button onClick={validateInvoice}>
                    Continue to payment <ArrowRight className="size-4" />
                  </Button>
                </div>
              </section>
            )}

            {step === 2 && (
              <section className="rounded-2xl border border-line bg-white p-5">
                <h2 className="flex items-center gap-2 text-sm font-semibold"><CreditCard className="size-4 text-volt-600" /> Payment method</h2>
                <div className="mt-2 rounded-lg bg-volt-50 px-3 py-2 text-[11px] leading-4 text-volt-700">
                  <Info className="mr-1 inline size-3.5" />
                  Demo build: no payment gateway is connected and no card details are collected. Selecting a method
                  records a <strong>simulated</strong> payment with the order.
                </div>
                <div className="mt-3 space-y-2">
                  {(Object.keys(paymentLabels) as PaymentMethod[]).map((method) => {
                    const Icon = paymentIcons[method];
                    return (
                      <label
                        key={method}
                        className={cn(
                          "flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition",
                          payment === method ? "border-ink-900 bg-mist/50" : "border-line hover:border-ink-300"
                        )}
                      >
                        <input
                          type="radio"
                          name="payment"
                          checked={payment === method}
                          onChange={() => setPayment(method)}
                          className="size-4 accent-ink-900"
                        />
                        <Icon className="size-4 text-ink-500" />
                        <span className="flex-1">
                          <span className="block text-sm font-semibold text-ink-900">{paymentLabels[method].label}</span>
                          <span className="block text-[11px] text-ink-400">{paymentLabels[method].description}</span>
                        </span>
                        {method === "cod" && <span className="text-[11px] font-medium text-ink-500">+ {formatINR(COD_FEE)}</span>}
                      </label>
                    );
                  })}
                </div>
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    <ArrowLeft className="size-4" /> Back
                  </Button>
                  <Button onClick={() => setStep(3)}>
                    Review order <ArrowRight className="size-4" />
                  </Button>
                </div>
              </section>
            )}

            {step === 3 && (
              <section className="rounded-2xl border border-line bg-white p-5">
                <h2 className="text-sm font-semibold">Review & place order</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-line p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">Delivering to</p>
                    <p className="mt-1 text-xs font-semibold text-ink-900">{address.fullName}</p>
                    <p className="mt-0.5 text-[11px] leading-5 text-ink-500">
                      {address.line1}{address.line2 ? `, ${address.line2}` : ""}<br />
                      {address.city}, {address.state} {address.pincode}<br />
                      {address.phone} · {address.email}
                    </p>
                    <button type="button" onClick={() => setStep(0)} className="mt-2 text-[11px] font-semibold text-volt-600">Edit</button>
                  </div>
                  <div className="rounded-xl border border-line p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">Payment & delivery</p>
                    <p className="mt-1 text-xs font-semibold text-ink-900">{paymentLabels[payment].label}</p>
                    <p className="mt-0.5 text-[11px] leading-5 text-ink-500">
                      {speed === "express" ? "Express delivery" : "Standard delivery"}<br />
                      {invoice.business ? `GST invoice · ${invoice.companyName}` : "Individual invoice"}
                    </p>
                    <button type="button" onClick={() => setStep(2)} className="mt-2 text-[11px] font-semibold text-volt-600">Edit</button>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {cart.map((line) => (
                    <div key={line.key} className="flex items-center gap-3 rounded-xl border border-line p-2.5">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-mist">
                        <Image src={line.image} alt="" fill sizes="48px" className="object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-ink-900">{line.name}</p>
                        <p className="text-[10px] text-ink-400">{[line.color, line.storage].filter(Boolean).join(" · ")} · Qty {line.qty}</p>
                      </div>
                      <p className="text-xs font-semibold">{formatINR(line.price * line.qty)}</p>
                    </div>
                  ))}
                </div>

                <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-[11px] leading-5 text-ink-500">
                  <input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} className="mt-0.5 size-4 accent-ink-900" />
                  <span>
                    I agree to the <Link href="/support#terms" className="font-semibold text-volt-600 underline">terms of sale</Link> and the{" "}
                    <Link href="/support#returns" className="font-semibold text-volt-600 underline">7-day replacement policy</Link>. I understand this is a demo checkout and no money will be charged.
                  </span>
                </label>

                {errors.length > 0 && (
                  <ul className="mt-3 space-y-1 rounded-lg bg-danger-soft px-3 py-2 text-[11px] text-danger">
                    {errors.map((error) => <li key={error}>• {error}</li>)}
                  </ul>
                )}

                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <Button variant="outline" onClick={() => setStep(2)}>
                    <ArrowLeft className="size-4" /> Back
                  </Button>
                  <Button onClick={placeOrder} disabled={placing || !accepted} size="lg" className="flex-1">
                    {placing ? <><Loader2 className="size-4 animate-spin" /> Placing order…</> : <>Place order · {formatINR(total)}</>}
                  </Button>
                </div>
                <p className="mt-2 flex items-center justify-center gap-1.5 text-[10px] text-ink-400">
                  <Lock className="size-3" /> Stock is reserved only after server-side validation succeeds.
                </p>
              </section>
            )}
          </div>

          <aside className="lg:sticky lg:top-32">
            <div className="rounded-2xl border border-line bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-700">Order summary</h2>
                <span className="text-[11px] text-ink-400">{itemCount} {itemCount === 1 ? "item" : "items"}</span>
              </div>
              <div className="mt-3 max-h-56 space-y-2 overflow-auto pr-1">
                {cart.map((line) => (
                  <div key={line.key} className="flex items-center gap-2">
                    <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-mist">
                      <Image src={line.image} alt="" fill sizes="40px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-medium text-ink-800">{line.name}</p>
                      <p className="text-[10px] text-ink-400">Qty {line.qty}</p>
                    </div>
                    <p className="text-[11px] font-semibold">{formatINR(line.price * line.qty)}</p>
                  </div>
                ))}
              </div>
              <dl className="mt-4 space-y-2 border-t border-line pt-4 text-xs">
                <div className="flex justify-between text-ink-600"><dt>Subtotal</dt><dd>{formatINR(cartSubtotal)}</dd></div>
                {coupon && (
                  <div className="flex justify-between text-success"><dt>Coupon {coupon.code}</dt><dd>− {formatINR(coupon.discount)}</dd></div>
                )}
                <div className="flex justify-between text-ink-600"><dt>Delivery</dt><dd>{shipping === 0 ? "Free" : formatINR(shipping)}</dd></div>
                {codFee > 0 && <div className="flex justify-between text-ink-600"><dt>COD handling</dt><dd>{formatINR(codFee)}</dd></div>}
                <div className="flex justify-between border-t border-line pt-2 text-base font-semibold text-ink-900"><dt>Total</dt><dd>{formatINR(total)}</dd></div>
                <p className="text-right text-[10px] text-ink-400">Includes {formatINR(gst)} GST</p>
              </dl>
              {couponError && <p className="mt-2 rounded-lg bg-danger-soft px-2.5 py-1.5 text-[11px] text-danger">{couponError}</p>}
              {cartMrp > cartSubtotal && (
                <p className="mt-3 rounded-lg bg-success-soft px-3 py-2 text-[11px] font-medium text-success">
                  Savings {formatINR(cartMrp - cartSubtotal + (coupon?.discount ?? 0))}
                </p>
              )}
              <ul className="mt-4 space-y-2 text-[11px] text-ink-500">
                <li className="flex items-center gap-2"><ShieldCheck className="size-3.5 text-volt-600" /> 7-day replacement, doorstep pickup</li>
                <li className="flex items-center gap-2"><BadgeCheck className="size-3.5 text-volt-600" /> Genuine stock with brand warranty</li>
                <li className="flex items-center gap-2"><Lock className="size-3.5 text-volt-600" /> Card details are never collected or stored</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  required,
  type = "text",
  inputMode,
  autoComplete,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  type?: string;
  inputMode?: "text" | "tel" | "email" | "numeric";
  autoComplete?: string;
  className?: string;
}) {
  const id = label.toLowerCase().replace(/[^a-z]+/g, "-");
  return (
    <div className={className}>
      <label htmlFor={id} className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 h-10 w-full rounded-lg border border-line px-3 text-sm outline-none transition focus:border-volt-500 focus:ring-4 focus:ring-volt-500/10"
      />
    </div>
  );
}
