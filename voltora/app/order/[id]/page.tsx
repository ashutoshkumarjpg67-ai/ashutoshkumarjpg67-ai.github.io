import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ClipboardList, CreditCard, MapPin, PackageCheck, Truck } from "lucide-react";
import { getOrder } from "@/lib/store";
import { orderStatusFlow } from "@/lib/constants";
import { formatDate, formatDateTime, formatINR } from "@/lib/format";
import { Badge } from "@/components/ui";
import { OrderActions } from "@/components/order/order-actions";

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = {
  title: "Order details",
  robots: { index: false, follow: false },
};

export default async function OrderPage({ params }: Props) {
  const { id } = await params;
  const order = getOrder(id);
  if (!order) notFound();

  const currentIndex = orderStatusFlow.indexOf(order.status as (typeof orderStatusFlow)[number]);
  const failure = order.status === "Cancelled";
  const returned = order.status === "Returned" || order.status === "Refunded";

  return (
    <div className="bg-mist/40 pb-16">
      <div className="wrap py-8">
        <div className="rounded-2xl border border-line bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className={`flex size-11 items-center justify-center rounded-full ${failure ? "bg-danger-soft text-danger" : "bg-success-soft text-success"}`}>
                {failure ? <ClipboardList className="size-5" /> : <CheckCircle2 className="size-5" />}
              </span>
              <div>
                <p className="eyebrow text-gold-600">{failure ? "Order cancelled" : "Order confirmed"}</p>
                <h1 className="mt-1 font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
                  {failure ? "This order was cancelled" : "Thank you — your order is in"}
                </h1>
                <p className="mt-1 text-sm text-ink-500">
                  {order.id} · placed {formatDateTime(order.createdAt)} · {order.paymentMethod === "cod" ? "Cash on delivery" : "Paid online (demo)"}
                </p>
              </div>
            </div>
            <OrderActions orderId={order.id} status={order.status} />
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Badge tone="dark">Status: {order.status}</Badge>
            <Badge tone={order.paymentStatus === "Paid" ? "success" : order.paymentStatus === "Refunded" ? "blue" : "neutral"}>
              Payment: {order.paymentStatus}
            </Badge>
            {order.trackingId && <Badge tone="neutral">Tracking: {order.trackingId}</Badge>}
            {order.couponCode && <Badge tone="gold">Coupon {order.couponCode}</Badge>}
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-line bg-white p-6">
          <h2 className="flex items-center gap-2 text-sm font-semibold"><Truck className="size-4 text-volt-600" /> Shipment progress</h2>
          {returned ? (
            <p className="mt-3 text-sm text-ink-500">
              {order.status === "Refunded"
                ? "The return was received and the refund has been marked as processed."
                : "The return was picked up. Refund is processed once the warehouse completes inspection."}
            </p>
          ) : (
            <ol className="mt-5 grid gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {orderStatusFlow.map((status, index) => {
                const reached = currentIndex >= index && !failure;
                return (
                  <li key={status} className="flex items-start gap-2 sm:flex-col sm:gap-1.5">
                    <span className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${reached ? "bg-ink-900 text-white" : "bg-mist text-ink-300"}`}>
                      {reached ? "✓" : index + 1}
                    </span>
                    <span className={`text-[11px] leading-4 ${reached ? "font-semibold text-ink-900" : "text-ink-400"}`}>{status}</span>
                  </li>
                );
              })}
            </ol>
          )}
          <div className="mt-5 space-y-2 border-t border-line pt-4">
            {order.timeline.slice(-4).reverse().map((event, index) => (
              <div key={`${event.status}-${index}`} className="flex items-start gap-2 text-[11px]">
                <span className="mt-1 size-1.5 rounded-full bg-gold-500" />
                <span className="w-32 shrink-0 font-semibold text-ink-700">{event.status}</span>
                <span className="flex-1 text-ink-500">{event.note}</span>
                <span className="shrink-0 text-ink-400">{formatDateTime(event.at)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 grid items-start gap-4 lg:grid-cols-[1fr_380px]">
          <div className="rounded-2xl border border-line bg-white p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold"><PackageCheck className="size-4 text-volt-600" /> Items in this order</h2>
            <ul className="mt-4 divide-y divide-line">
              {order.items.map((item) => (
                <li key={`${item.slug}-${item.storage ?? ""}`} className="flex gap-3 py-3 first:pt-0">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-mist">
                    <Image src={item.image} alt="" fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-400">{item.brand}</p>
                    <Link href={`/p/${item.slug}`} className="text-sm font-semibold text-ink-900 hover:text-volt-600">{item.name}</Link>
                    <p className="mt-0.5 text-[11px] text-ink-400">{[item.color, item.storage].filter(Boolean).join(" · ")} · Qty {item.qty}</p>
                  </div>
                  <p className="text-sm font-semibold">{formatINR(item.unitPrice * item.qty)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
              <Link href="/support#returns" className="text-xs font-semibold text-volt-600 hover:text-volt-700">Return policy</Link>
              <span className="text-ink-300">·</span>
              <Link href="/support#contact" className="text-xs font-semibold text-volt-600 hover:text-volt-700">Need help with this order?</Link>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-line bg-white p-6">
              <h2 className="text-sm font-semibold">Price details</h2>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between text-ink-600"><dt>Items subtotal</dt><dd>{formatINR(order.subtotal)}</dd></div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-success"><dt>Coupon {order.couponCode}</dt><dd>− {formatINR(order.discount)}</dd></div>
                )}
                <div className="flex justify-between text-ink-600"><dt>Delivery</dt><dd>{order.shipping === 0 ? "Free" : formatINR(order.shipping)}</dd></div>
                {order.codFee ? <div className="flex justify-between text-ink-600"><dt>COD handling</dt><dd>{formatINR(order.codFee)}</dd></div> : null}
                <div className="flex justify-between border-t border-line pt-2 text-base font-semibold text-ink-900"><dt>Total</dt><dd>{formatINR(order.total)}</dd></div>
                <p className="text-right text-[10px] text-ink-400">Includes {formatINR(order.gst)} GST</p>
              </dl>
            </div>

            <div className="rounded-2xl border border-line bg-white p-6">
              <h2 className="flex items-center gap-2 text-sm font-semibold"><MapPin className="size-4 text-volt-600" /> Delivery address</h2>
              <p className="mt-2 text-xs font-semibold text-ink-900">{order.address.fullName}</p>
              <p className="mt-1 text-[11px] leading-5 text-ink-500">
                {order.address.line1}{order.address.line2 ? `, ${order.address.line2}` : ""}<br />
                {order.address.city}, {order.address.state} {order.address.pincode}<br />
                {order.address.phone} · {order.address.email}
              </p>
              {order.address.companyName && (
                <p className="mt-2 rounded-lg bg-mist px-2.5 py-1.5 text-[10px] text-ink-500">
                  GST invoice: {order.address.companyName} · {order.address.gstin}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-line bg-white p-6">
              <h2 className="flex items-center gap-2 text-sm font-semibold"><CreditCard className="size-4 text-volt-600" /> Payment</h2>
              <p className="mt-2 text-[11px] leading-5 text-ink-500">
                Method: <span className="font-semibold text-ink-900">{order.paymentMethod.toUpperCase()}</span><br />
                Status: {order.paymentStatus}<br />
                Order date: {formatDate(order.createdAt)}
              </p>
              <p className="mt-2 text-[10px] leading-4 text-ink-400">
                Demo build: payments are simulated. No card data was collected and no money was charged.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/orders" className="text-sm font-semibold text-volt-600 hover:text-volt-700">All my orders →</Link>
          <Link href="/search" className="text-sm font-semibold text-ink-500 hover:text-ink-900">Continue shopping</Link>
        </div>
      </div>
    </div>
  );
}
