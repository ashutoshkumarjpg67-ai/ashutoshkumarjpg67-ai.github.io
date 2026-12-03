import { NextResponse } from "next/server";
import { createOrder } from "@/lib/store";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import type { Address, PaymentMethod } from "@/lib/types";

const paymentMethods: PaymentMethod[] = ["upi", "card", "netbanking", "wallet", "emi", "cod"];

export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, "orders"), 12, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many checkout attempts. Please wait a minute." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (rawItems.length === 0 || rawItems.length > 20) {
    return NextResponse.json({ error: "Your cart is empty or too large." }, { status: 400 });
  }
  if (!paymentMethods.includes(body.paymentMethod as PaymentMethod)) {
    return NextResponse.json({ error: "Choose a valid payment method." }, { status: 400 });
  }
  if (!body.address || typeof body.address !== "object") {
    return NextResponse.json({ error: "A delivery address is required." }, { status: 400 });
  }

  const items = rawItems.map((item) => {
    const record = item as Record<string, unknown>;
    return {
      slug: String(record.slug ?? ""),
      qty: Number(record.qty ?? 1),
      color: record.color ? String(record.color) : undefined,
      storage: record.storage ? String(record.storage) : undefined,
    };
  });

  const result = createOrder({
    items,
    address: body.address as Address,
    paymentMethod: body.paymentMethod as PaymentMethod,
    couponCode: body.couponCode ? String(body.couponCode) : undefined,
    delivery: body.delivery === "express" ? "express" : "standard",
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }

  return NextResponse.json(
    {
      order: result.order,
      payment: {
        mode: "demo",
        note: "No payment gateway is connected in this build. The order was recorded without charging a card.",
      },
    },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
