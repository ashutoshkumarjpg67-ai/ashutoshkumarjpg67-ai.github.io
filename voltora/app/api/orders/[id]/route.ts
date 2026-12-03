import { NextResponse } from "next/server";
import { getOrder, updateOrderStatus } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";

const statuses: OrderStatus[] = [
  "Pending", "Confirmed", "Processing", "Packed", "Shipped",
  "Out for delivery", "Delivered", "Cancelled", "Returned", "Refunded",
];

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = getOrder(id);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({ order }, { headers: { "Cache-Control": "no-store" } });
}

/**
 * Demo fulfilment endpoint. In production this route must sit behind staff
 * authentication plus a role check (fulfilment:write) before touching orders.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const status = body.status as OrderStatus;
  if (!statuses.includes(status)) {
    return NextResponse.json({ error: "Unknown order status." }, { status: 400 });
  }

  const result = updateOrderStatus(id, status, body.note ? String(body.note) : undefined);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });

  return NextResponse.json({ order: result.order });
}
