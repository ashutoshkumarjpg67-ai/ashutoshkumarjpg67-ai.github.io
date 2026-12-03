import type { Product } from "@/lib/types";
import { emiPerMonth, formatINR } from "@/lib/format";

export const testimonials = [
  {
    name: "Ananya Rao",
    city: "Bengaluru",
    rating: 5,
    quote:
      "The spec sheets are honest and the compare view sold me on a laptop I would have missed. Delivered in 26 hours, sealed and with the invoice ready for my company claim.",
    product: "MacBook Air 13-inch (M4)",
  },
  {
    name: "Rahul Mehta",
    city: "Mumbai",
    rating: 5,
    quote:
      "I asked the assistant for a phone under ₹20,000 for my father. It listed three real options with the trade-offs spelled out, no nonsense. That is how shopping should work.",
    product: "Samsung Galaxy M35 5G",
  },
  {
    name: "Fatima Sheikh",
    city: "Hyderabad",
    rating: 4,
    quote:
      "Exchange value was credited the same day and the pickup happened alongside delivery. The tracking page updated at every step, which made the whole thing feel handled.",
    product: "iPhone 16",
  },
  {
    name: "Vikram Singh",
    city: "Delhi",
    rating: 5,
    quote:
      "Ordered a TV on a Tuesday evening and it was installed by Thursday afternoon. The delivery team even calibrated the picture before leaving.",
    product: "LG OLED evo C4 55-inch",
  },
  {
    name: "Sneha Kulkarni",
    city: "Pune",
    rating: 5,
    quote:
      "Returned a pair of earbuds because the fit was wrong. Pickup was scheduled in one click, refund landed in four days. No forms, no follow-up calls.",
    product: "Samsung Galaxy Buds3 Pro",
  },
  {
    name: "Arjun Nair",
    city: "Kochi",
    rating: 4,
    quote:
      "The price dropped two days after I bought my laptop. The price-protection credit was processed without me having to argue about it.",
    product: "Dell XPS 13 (9350)",
  },
];

const reviewPool = [
  {
    author: "Aditya S.",
    title: "Exactly as described",
    body: "Packaging was sealed and the unit matches the listing down to the colour. Set-up took ten minutes and everything works as expected.",
  },
  {
    author: "Meera J.",
    title: "Worth the upgrade",
    body: "Replaced a four-year-old device and the difference is obvious. Battery easily lasts a full working day for me.",
  },
  {
    author: "Karan P.",
    title: "Good value at this price",
    body: "Does the basics very well. I would have liked a slightly better bundled cable, but no complaints about the device itself.",
  },
  {
    author: "Divya R.",
    title: "Delivery was the best part",
    body: "Ordered in the evening, arrived before lunch the next day. The delivery partner waited while I checked everything.",
  },
  {
    author: "Nikhil T.",
    title: "Solid, with one caveat",
    body: "Performance has been smooth for everyday use. It picks up fingerprints quickly, so a case is worth adding to the order.",
  },
  {
    author: "Ishita B.",
    title: "Would buy again",
    body: "Bought this as a gift and ended up ordering a second for myself. Support answered my warranty question in minutes.",
  },
];

export type Review = {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verified: boolean;
  helpful: number;
};

function hash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i += 1) h = (h * 31 + text.charCodeAt(i)) % 100000;
  return h;
}

export function reviewsFor(product: Product): Review[] {
  const seed = hash(product.slug);
  const base = Math.round(product.rating);
  return Array.from({ length: 4 }, (_, i) => {
    const entry = reviewPool[(seed + i * 3) % reviewPool.length];
    const rating = Math.max(3, Math.min(5, base + ((seed + i) % 3 === 0 ? -1 : 0)));
    const date = new Date(Date.UTC(2025, (seed + i * 5) % 12, ((seed + i * 7) % 27) + 1)).toISOString();
    return {
      id: `${product.slug}-r${i}`,
      author: entry.author,
      rating,
      title: entry.title,
      body: entry.body,
      date,
      verified: true,
      helpful: 4 + ((seed + i * 11) % 40),
    };
  });
}

export function ratingBreakdown(product: Product): { stars: number; count: number; pct: number }[] {
  const total = product.reviewCount;
  const weights = product.rating >= 4.6 ? [0.76, 0.16, 0.05, 0.02, 0.01] : product.rating >= 4.3 ? [0.62, 0.24, 0.09, 0.03, 0.02] : [0.48, 0.29, 0.14, 0.06, 0.03];
  return [5, 4, 3, 2, 1].map((stars, i) => ({
    stars,
    count: Math.round(total * weights[i]),
    pct: Math.round(weights[i] * 100),
  }));
}

export function qaFor(product: Product): { q: string; a: string; by: string }[] {
  return [
    {
      q: "What warranty do I get with this product?",
      a: `${product.warranty}. The invoice stored in your account is the warranty proof.`,
      by: "Ashutosh Electronics Support",
    },
    {
      q: "Can I return or replace it if something is wrong?",
      a: `Yes — this product carries a ${product.returnWindow}. Raise a request from your order page and a pickup is scheduled.`,
      by: "Ashutosh Electronics Support",
    },
    {
      q: "Is no-cost EMI available?",
      a: `EMI starts at ${formatINR(emiPerMonth(product.price))}/month for 9 months on eligible credit cards. The exact plan is shown at checkout once your card is selected.`,
      by: "Ashutosh Electronics Support",
    },
  ];
}
