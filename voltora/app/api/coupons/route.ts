import { NextResponse } from "next/server";
import { evaluateCoupon } from "@/lib/data/coupons";
import { formatINR } from "@/lib/format";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const limit = rateLimit(clientKey(request, "coupon"), 20, 60_000);
  if (!limit.ok) return NextResponse.json({ error: "Too many attempts." }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const code = String((body as { code?: unknown })?.code ?? "").trim();
  const subtotal = Number((body as { subtotal?: unknown })?.subtotal);

  if (!code || !Number.isFinite(subtotal) || subtotal <= 0) {
    return NextResponse.json({ error: "Provide a coupon code and cart subtotal." }, { status: 400 });
  }

  const result = evaluateCoupon(code, Math.floor(subtotal));
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.message }, { status: 200 });
  }

  return NextResponse.json({
    ok: true,
    code: result.coupon.code,
    title: result.coupon.title,
    discount: result.discount,
    message: `${result.coupon.code} applied — ${formatINR(result.discount)} off.`,
  });
}
