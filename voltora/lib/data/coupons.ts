import type { Coupon } from "@/lib/types";

/**
 * Demo coupon table. Production would read these from the database and validate
 * usage limits, expiry windows and customer eligibility server-side.
 */
export const coupons: Coupon[] = [
  {
    code: "VOLT10",
    title: "10% off your order",
    description: "Up to ₹2,500 off on orders above ₹15,000.",
    type: "percent",
    value: 10,
    minOrder: 15000,
    maxDiscount: 2500,
    active: true,
  },
  {
    code: "FIRST500",
    title: "₹500 welcome credit",
    description: "Flat ₹500 off on your first order above ₹4,999.",
    type: "flat",
    value: 500,
    minOrder: 4999,
    active: true,
  },
  {
    code: "AUDIO1500",
    title: "₹1,500 off audio",
    description: "Flat ₹1,500 off headphones, earbuds and speakers above ₹9,999.",
    type: "flat",
    value: 1500,
    minOrder: 9999,
    active: true,
  },
  {
    code: "SAVE5",
    title: "5% instant discount",
    description: "5% off, up to ₹1,000, on orders above ₹5,000.",
    type: "percent",
    value: 5,
    minOrder: 5000,
    maxDiscount: 1000,
    active: true,
  },
];

export const couponByCode = new Map(coupons.map((c) => [c.code, c]));

export function evaluateCoupon(code: string, subtotal: number) {
  const coupon = couponByCode.get(code.trim().toUpperCase());
  if (!coupon || !coupon.active) {
    return { ok: false as const, message: "That coupon code is not valid." };
  }
  if (subtotal < coupon.minOrder) {
    return {
      ok: false as const,
      message: `Add ₹${(coupon.minOrder - subtotal).toLocaleString("en-IN")} more to use ${coupon.code}.`,
    };
  }
  const raw = coupon.type === "percent" ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
  const discount = coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
  return { ok: true as const, coupon, discount: Math.min(discount, subtotal) };
}
