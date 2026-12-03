import { evaluateCoupon } from "@/lib/data/coupons";
import { getProduct, priceRange } from "@/lib/catalog";
import { COD_FEE, EXPRESS_SHIPPING, FREE_SHIPPING_THRESHOLD, MAX_QTY_PER_LINE, STANDARD_SHIPPING } from "@/lib/constants";
import type { PaymentMethod } from "@/lib/types";

export type DeliverySpeed = "standard" | "express";

export type QuoteLine = {
  slug: string;
  productId: string;
  name: string;
  brand: string;
  image: string;
  color?: string;
  storage?: string;
  unitPrice: number;
  unitMrp: number;
  qty: number;
  lineTotal: number;
};

export type QuoteInput = {
  items: { slug: string; qty: number; color?: string; storage?: string }[];
  couponCode?: string;
  delivery?: DeliverySpeed;
  paymentMethod?: PaymentMethod;
};

export type Quote = {
  ok: true;
  lines: QuoteLine[];
  subtotal: number;
  mrpTotal: number;
  discount: number;
  couponCode?: string;
  shipping: number;
  codFee: number;
  gst: number;
  total: number;
  freeShippingGap: number;
};

export type QuoteError = { ok: false; error: string };

export { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING, EXPRESS_SHIPPING };

export function quoteCart(
  input: QuoteInput,
  stockOf?: (slug: string) => number
): Quote | QuoteError {
  if (!input.items?.length) return { ok: false, error: "Your cart is empty." };

  const lines: QuoteLine[] = [];
  for (const item of input.items) {
    const product = getProduct(item.slug);
    if (!product) return { ok: false, error: `A product in your cart is no longer available.` };
    const qty = Math.floor(Number(item.qty));
    if (!Number.isFinite(qty) || qty < 1 || qty > MAX_QTY_PER_LINE) {
      return { ok: false, error: `Quantity must be between 1 and ${MAX_QTY_PER_LINE} for ${product.name}.` };
    }
    const storage = product.variants?.find((v) => v.label === item.storage);
    if (item.storage && product.variants?.length && !storage) {
      return { ok: false, error: `That storage option is not available for ${product.name}.` };
    }
    const unitPrice = storage?.price ?? priceRange(product).min;
    const unitMrp = storage?.mrp ?? product.mrp;
    const available = stockOf ? stockOf(item.slug) : product.stock;
    if (available < qty) {
      return {
        ok: false,
        error: `${product.name} has only ${available} unit${available === 1 ? "" : "s"} left. Please adjust the quantity.`,
      };
    }
    lines.push({
      slug: product.slug,
      productId: product.id,
      name: product.name,
      brand: product.brand,
      image: product.image,
      color: item.color,
      storage: item.storage,
      unitPrice,
      unitMrp,
      qty,
      lineTotal: unitPrice * qty,
    });
  }

  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const mrpTotal = lines.reduce((sum, l) => sum + l.unitMrp * l.qty, 0);

  let discount = 0;
  let couponCode: string | undefined;
  if (input.couponCode) {
    const result = evaluateCoupon(input.couponCode, subtotal);
    if (!result.ok) return { ok: false, error: result.message };
    discount = result.discount;
    couponCode = result.coupon.code;
  }

  const shipping =
    input.delivery === "express"
      ? EXPRESS_SHIPPING
      : subtotal - discount >= FREE_SHIPPING_THRESHOLD
        ? 0
        : STANDARD_SHIPPING;
  const codFee = input.paymentMethod === "cod" ? COD_FEE : 0;
  const total = Math.max(0, subtotal - discount + shipping + codFee);
  const gst = Math.round((total * 18) / 118);

  return {
    ok: true,
    lines,
    subtotal,
    mrpTotal,
    discount,
    couponCode,
    shipping,
    codFee,
    gst,
    total,
    freeShippingGap: Math.max(0, FREE_SHIPPING_THRESHOLD - (subtotal - discount)),
  };
}
