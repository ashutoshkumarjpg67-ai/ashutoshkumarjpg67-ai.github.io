const storeTimeZone = "Asia/Kolkata";

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(value: number): string {
  return inr.format(Math.round(value));
}

export function discountPercent(price: number, mrp: number): number {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function emiPerMonth(price: number, months = 9): number {
  return Math.round(price / months);
}

export function deliveryDate(days: number, from = new Date()): string {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: storeTimeZone });
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: storeTimeZone,
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: storeTimeZone,
  });
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} day${days > 1 ? "s" : ""} ago`;
  return formatDate(iso);
}

export function pincodeIsServiceable(pincode: string): { ok: boolean; etaDays: number; city: string } {
  if (!/^\d{6}$/.test(pincode)) return { ok: false, etaDays: 0, city: "" };
  // Demo serviceability model: deterministic by PIN prefix. Replace with the
  // logistics partner's PIN-code API in production.
  const prefix = Number(pincode.slice(0, 2));
  const metros = [11, 12, 40, 50, 56, 60, 70, 78, 79, 38, 41, 20];
  const ok = prefix >= 11 && prefix <= 85 && prefix % 11 !== 0;
  return { ok, etaDays: metros.includes(prefix) ? 1 : 3, city: ok ? "Serviceable" : "Not serviceable" };
}
