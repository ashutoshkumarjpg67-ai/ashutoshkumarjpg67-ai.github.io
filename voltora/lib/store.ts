import { products, priceRange } from "@/lib/catalog";
import { quoteCart, type DeliverySpeed } from "@/lib/pricing";
import { pincodeIsServiceable } from "@/lib/format";
import type { Address, Order, OrderStatus, PaymentMethod, TimelineEvent } from "@/lib/types";

export type InventoryItem = {
  slug: string;
  name: string;
  brand: string;
  category: string;
  stock: number;
  reorderLevel: number;
  warehouses: { name: string; qty: number }[];
};

export type StockMovement = {
  id: string;
  slug: string;
  name: string;
  delta: number;
  reason: string;
  at: string;
};

type Db = {
  inventory: Map<string, InventoryItem>;
  orders: Order[];
  movements: StockMovement[];
  counter: number;
};

const DAY = 86_400_000;

const demoAddresses: Address[] = [
  { fullName: "Ananya Rao", phone: "9845012345", email: "ananya.rao@example.com", line1: "14, 3rd Cross, Indiranagar", city: "Bengaluru", state: "Karnataka", pincode: "560038", type: "Home" },
  { fullName: "Rahul Mehta", phone: "9820098200", email: "rahul.mehta@example.com", line1: "B-704, Sea Breeze, Andheri West", city: "Mumbai", state: "Maharashtra", pincode: "400053", type: "Home" },
  { fullName: "Fatima Sheikh", phone: "9949099490", email: "fatima.sheikh@example.com", line1: "8-2-293, Banjara Hills", city: "Hyderabad", state: "Telangana", pincode: "500034", type: "Work" },
  { fullName: "Vikram Singh", phone: "9811098110", email: "vikram.singh@example.com", line1: "C-21, Greater Kailash II", city: "New Delhi", state: "Delhi", pincode: "110048", type: "Home" },
  { fullName: "Sneha Kulkarni", phone: "9822098220", email: "sneha.kulkarni@example.com", line1: "Flat 5, Ivy Residency, Kalyani Nagar", city: "Pune", state: "Maharashtra", pincode: "411006", type: "Home" },
  { fullName: "Arjun Nair", phone: "9847098470", email: "arjun.nair@example.com", line1: "42, Marine Drive, Panampilly Nagar", city: "Kochi", state: "Kerala", pincode: "682036", type: "Home" },
];

const seedStatuses: OrderStatus[] = [
  "Delivered", "Delivered", "Shipped", "Delivered", "Packed", "Processing",
  "Confirmed", "Out for delivery", "Delivered", "Pending", "Delivered", "Cancelled",
  "Delivered", "Returned", "Shipped", "Delivered", "Processing", "Delivered",
  "Refunded", "Delivered", "Confirmed", "Packed", "Delivered", "Shipped",
];

const forwardFlow: OrderStatus[] = ["Pending", "Confirmed", "Processing", "Packed", "Shipped", "Out for delivery", "Delivered"];

export const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Processing", "Cancelled"],
  Processing: ["Packed", "Cancelled"],
  Packed: ["Shipped", "Cancelled"],
  Shipped: ["Out for delivery"],
  "Out for delivery": ["Delivered"],
  Delivered: ["Returned"],
  Cancelled: [],
  Returned: ["Refunded"],
  Refunded: [],
};

const statusNote: Record<OrderStatus, string> = {
  Pending: "Order received. Awaiting payment confirmation.",
  Confirmed: "Order confirmed and sent to the fulfilment centre.",
  Processing: "Picking and packing in progress.",
  Packed: "Packed and ready for handover to the courier.",
  Shipped: "Handed to the courier partner.",
  "Out for delivery": "With the delivery partner for today's route.",
  Delivered: "Delivered and signed for.",
  Cancelled: "Order cancelled. Payment reversal initiated where applicable.",
  Returned: "Return picked up and received at the warehouse.",
  Refunded: "Refund processed to the original payment method.",
};

function buildTimeline(status: OrderStatus, createdAt: string): TimelineEvent[] {
  const start = new Date(createdAt).getTime();
  const events: TimelineEvent[] = [];
  const sequence = forwardFlow.slice(0, forwardFlow.indexOf(status) + 1);
  const effective =
    status === "Cancelled"
      ? ["Pending", "Confirmed"]
      : status === "Returned" || status === "Refunded"
        ? forwardFlow.slice(0, 7)
        : sequence;

  effective.forEach((s, i) => {
    events.push({
      status: s as OrderStatus,
      at: new Date(start + i * 14 * 3_600_000).toISOString(),
      note: statusNote[s as OrderStatus],
    });
  });
  if (status === "Cancelled" || status === "Returned" || status === "Refunded") {
    events.push({ status, at: new Date(start + 2 * DAY).toISOString(), note: statusNote[status] });
  }
  return events;
}

function seedDb(): Db {
  const inventory = new Map<string, InventoryItem>();
  for (const product of products) {
    inventory.set(product.slug, {
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      category: product.category,
      stock: product.stock,
      reorderLevel: 12,
      warehouses: [
        { name: "Bengaluru DC", qty: Math.ceil(product.stock * 0.7) },
        { name: "Mumbai DC", qty: Math.floor(product.stock * 0.3) },
      ],
    });
  }

  const orders: Order[] = seedStatuses.map((status, i) => {
    const product = products[(i * 7 + 3) % products.length];
    const address = demoAddresses[i % demoAddresses.length];
    const qty = (i % 3) + 1;
    const createdAt = new Date(Date.now() - ((i * 2 + 1) * DAY) - i * 3_600_000).toISOString();
    const unitPrice = priceRange(product).min;
    const subtotal = unitPrice * qty;
    const paymentMethod: PaymentMethod = (["upi", "card", "netbanking", "emi", "cod", "wallet"] as PaymentMethod[])[i % 6];
    const shipping = subtotal >= 999 ? 0 : 99;
    const codFee = paymentMethod === "cod" ? 49 : 0;
    const total = subtotal + shipping + codFee;
    return {
      id: `VLT-${(20260 + i).toString(36).toUpperCase()}${(100 + i).toString(36).toUpperCase()}`,
      createdAt,
      items: [
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          brand: product.brand,
          image: product.image,
          color: product.colors[0]?.name,
          storage: product.variants?.[0]?.label,
          unitPrice,
          qty,
        },
      ],
      address,
      paymentMethod,
      paymentStatus: status === "Refunded" ? "Refunded" : paymentMethod === "cod" && status !== "Delivered" ? "Pending" : "Paid",
      subtotal,
      discount: 0,
      shipping,
      codFee,
      gst: Math.round((total * 18) / 118),
      total,
      status,
      timeline: buildTimeline(status, createdAt),
      trackingId: ["Shipped", "Out for delivery", "Delivered", "Returned", "Refunded"].includes(status)
        ? `VLTX${100234 + i * 37}IN`
        : undefined,
      carrier: ["Shipped", "Out for delivery", "Delivered", "Returned", "Refunded"].includes(status) ? "Ashutosh Electronics Express" : undefined,
      customerName: address.fullName,
      demo: true,
    };
  });

  return { inventory, orders: orders.reverse(), movements: [], counter: 0 };
}

const globalStore = globalThis as unknown as { __voltoraDb?: Db };
const db: Db = globalStore.__voltoraDb ?? seedDb();
globalStore.__voltoraDb = db;

export function stockOf(slug: string): number {
  return db.inventory.get(slug)?.stock ?? 0;
}

export function listInventory(): InventoryItem[] {
  return [...db.inventory.values()].sort((a, b) => a.stock - b.stock);
}

export function listMovements(limit = 30): StockMovement[] {
  return db.movements.slice(0, limit);
}

export function adjustInventory(slug: string, delta: number, reason: string): { ok: boolean; error?: string } {
  const item = db.inventory.get(slug);
  if (!item) return { ok: false, error: "Product not found." };
  if (!Number.isInteger(delta) || delta === 0) return { ok: false, error: "Adjustment must be a non-zero whole number." };
  if (item.stock + delta < 0) return { ok: false, error: `Only ${item.stock} units available to remove.` };
  item.stock += delta;
  db.movements.unshift({
    id: `MV-${db.movements.length + 1}`,
    slug,
    name: item.name,
    delta,
    reason,
    at: new Date().toISOString(),
  });
  return { ok: true };
}

export function getOrder(id: string): Order | undefined {
  return db.orders.find((o) => o.id.toUpperCase() === id.toUpperCase());
}

export function listOrders(): Order[] {
  return [...db.orders].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export type CreateOrderInput = {
  items: { slug: string; qty: number; color?: string; storage?: string }[];
  address: Address;
  paymentMethod: PaymentMethod;
  couponCode?: string;
  delivery?: DeliverySpeed;
};

export function isValidAddress(address: Partial<Address>): string | null {
  const required: (keyof Address)[] = ["fullName", "phone", "email", "line1", "city", "state", "pincode"];
  for (const key of required) {
    if (!String(address[key] ?? "").trim()) return `Please provide a valid ${key.replace(/([A-Z])/g, " $1").toLowerCase()}.`;
  }
  if (!/^\d{10}$/.test(String(address.phone).replace(/\D/g, "").slice(-10))) return "Please provide a 10-digit mobile number.";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(address.email))) return "Please provide a valid email address.";
  if (!/^\d{6}$/.test(String(address.pincode))) return "PIN code must be 6 digits.";
  if (!pincodeIsServiceable(String(address.pincode)).ok) return "We do not deliver to this PIN code yet.";
  return null;
}

export function createOrder(input: CreateOrderInput) {
  const addressError = isValidAddress(input.address);
  if (addressError) return { ok: false as const, error: addressError };

  const quote = quoteCart(input, stockOf);
  if (!quote.ok) return { ok: false as const, error: quote.error };

  // Re-check stock inside the same synchronous critical section before mutating.
  for (const line of quote.lines) {
    if (stockOf(line.slug) < line.qty) {
      return { ok: false as const, error: `${line.name} just went out of stock. Please update your cart.` };
    }
  }

  const id = `VLT-${Date.now().toString(36).toUpperCase().slice(-5)}${(db.counter++).toString(36).toUpperCase()}`;
  const createdAt = new Date().toISOString();
  const status: OrderStatus = input.paymentMethod === "cod" ? "Pending" : "Confirmed";

  for (const line of quote.lines) {
    const item = db.inventory.get(line.slug);
    if (item) item.stock -= line.qty;
    db.movements.unshift({
      id: `MV-${db.movements.length + 1}`,
      slug: line.slug,
      name: line.name,
      delta: -line.qty,
      reason: `Order ${id}`,
      at: createdAt,
    });
  }

  const order: Order = {
    id,
    createdAt,
    items: quote.lines.map((line) => ({
      productId: line.productId,
      slug: line.slug,
      name: line.name,
      brand: line.brand,
      image: line.image,
      color: line.color,
      storage: line.storage,
      unitPrice: line.unitPrice,
      qty: line.qty,
    })),
    address: input.address,
    paymentMethod: input.paymentMethod,
    paymentStatus: input.paymentMethod === "cod" ? "Pending" : "Paid",
    subtotal: quote.subtotal,
    discount: quote.discount,
    couponCode: quote.couponCode,
    shipping: quote.shipping,
    codFee: quote.codFee,
    gst: quote.gst,
    total: quote.total,
    status,
    timeline: [{ status, at: createdAt, note: statusNote[status] }],
    customerName: input.address.fullName,
    demo: true,
  };

  db.orders.unshift(order);
  return { ok: true as const, order };
}

export function updateOrderStatus(id: string, next: OrderStatus, note?: string) {
  const order = getOrder(id);
  if (!order) return { ok: false as const, error: "Order not found." };
  if (!allowedTransitions[order.status].includes(next)) {
    return { ok: false as const, error: `Cannot move an order from ${order.status} to ${next}.` };
  }

  if ((next === "Cancelled" || next === "Returned") && order.status !== "Cancelled") {
    for (const item of order.items) {
      const entry = db.inventory.get(item.slug);
      if (entry) entry.stock += item.qty;
      db.movements.unshift({
        id: `MV-${db.movements.length + 1}`,
        slug: item.slug,
        name: item.name,
        delta: item.qty,
        reason: `${next} restock · ${order.id}`,
        at: new Date().toISOString(),
      });
    }
  }

  order.status = next;
  order.timeline.push({ status: next, at: new Date().toISOString(), note: note?.trim() || statusNote[next] });
  if (next === "Shipped") {
    order.trackingId = order.trackingId ?? `VLTX${Math.floor(100000 + Math.random() * 899999)}IN`;
    order.carrier = order.carrier ?? "Ashutosh Electronics Express";
  }
  if (next === "Refunded") order.paymentStatus = "Refunded";
  if (next === "Delivered" && order.paymentMethod === "cod") order.paymentStatus = "Paid";
  return { ok: true as const, order };
}

export function orderStats() {
  const orders = db.orders;
  const billable = orders.filter((o) => !["Cancelled", "Refunded"].includes(o.status));
  const revenue = billable.reduce((sum, o) => sum + o.total, 0);
  const customers = new Set(orders.map((o) => o.address.email));
  const aov = billable.length ? Math.round(revenue / billable.length) : 0;
  const lowStock = listInventory().filter((i) => i.stock <= i.reorderLevel);
  const byDay: { date: string; revenue: number; orders: number }[] = [];
  for (let i = 13; i >= 0; i -= 1) {
    const start = new Date(Date.now() - i * DAY);
    const key = start.toISOString().slice(0, 10);
    const dayOrders = orders.filter((o) => o.createdAt.slice(0, 10) === key);
    byDay.push({
      date: key,
      orders: dayOrders.length,
      revenue: dayOrders.filter((o) => !["Cancelled", "Refunded"].includes(o.status)).reduce((s, o) => s + o.total, 0),
    });
  }
  const statusCounts = orders.reduce<Record<string, number>>((acc, o) => {
    acc[o.status] = (acc[o.status] ?? 0) + 1;
    return acc;
  }, {});
  const productUnits = new Map<string, { name: string; units: number; revenue: number }>();
  for (const order of billable) {
    for (const item of order.items) {
      const entry = productUnits.get(item.slug) ?? { name: item.name, units: 0, revenue: 0 };
      entry.units += item.qty;
      entry.revenue += item.unitPrice * item.qty;
      productUnits.set(item.slug, entry);
    }
  }
  const topProducts = [...productUnits.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 6);

  return {
    revenue,
    orders: orders.length,
    customers: customers.size,
    aov,
    lowStock,
    byDay,
    statusCounts,
    topProducts,
    modelledConversion: 3.4,
    demo: true as const,
  };
}

export function listCustomers() {
  const map = new Map<string, { name: string; email: string; city: string; orders: number; spend: number; joined: string }>();
  for (const order of db.orders) {
    const existing = map.get(order.address.email);
    if (existing) {
      existing.orders += 1;
      existing.spend += order.total;
      existing.joined = order.createdAt < existing.joined ? order.createdAt : existing.joined;
    } else {
      map.set(order.address.email, {
        name: order.address.fullName,
        email: order.address.email,
        city: order.address.city,
        orders: 1,
        spend: order.total,
        joined: order.createdAt,
      });
    }
  }
  return [...map.values()].sort((a, b) => b.spend - a.spend);
}

export { demoAddresses };
