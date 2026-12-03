import { products, priceRange, getProduct, sortProducts } from "@/lib/catalog";
import type { Product } from "@/lib/types";

export type AssistantPick = {
  slug: string;
  name: string;
  brand: string;
  price: number;
  mrp: number;
  image: string;
  rating: number;
  reviewCount: number;
  why: string;
  specs: { label: string; value: string }[];
};

export type AssistantReply = {
  message: string;
  picks: AssistantPick[];
  followUps: string[];
  grounded: true;
};

const categoryKeywords: Record<string, RegExp> = {
  smartphones: /\b(phone|mobile|smartphone|iphone|android|handset)\b/i,
  laptops: /\b(laptop|notebook|macbook|ultrabook)\b/i,
  tv: /\b(tv|television|oled|qled)\b/i,
  audio: /\b(headphone|headphones|earbud|earbuds|speaker|soundbar|audio|anc|noise cancelling)\b/i,
  gaming: /\b(gaming|console|ps5|playstation|xbox|controller)\b/i,
  appliances: /\b(fridge|refrigerator|washing|washer|ac|air conditioner|cooler|purifier)\b/i,
  accessories: /\b(charger|power bank|case|cover|watch|smartwatch|cable|accessor)/i,
  computers: /\b(monitor|keyboard|mouse|printer|desktop)\b/i,
};

const useCaseTags: { re: RegExp; tags: string[]; label: string }[] = [
  { re: /\bcamera|photos?|photography|video|vlog/i, tags: ["camera", "photography"], label: "camera quality" },
  { re: /\bgam(e|ing)|fps|refresh/i, tags: ["gaming", "performance", "high-refresh"], label: "gaming performance" },
  { re: /\bbattery|backup|charge|travel/i, tags: ["battery", "fast-charging"], label: "battery life" },
  { re: /\bstudent|college|study|class/i, tags: ["student", "battery", "value"], label: "student use" },
  { re: /\bwork|office|productivity|meeting/i, tags: ["work", "productivity", "battery"], label: "work use" },
  { re: /\banc|noise|commute|flight/i, tags: ["anc", "travel"], label: "noise cancelling" },
  { re: /\bpremium|flagship|best\b/i, tags: ["premium", "flagship"], label: "a premium feel" },
  { re: /\bbudget|cheap|affordable|value/i, tags: ["budget", "value"], label: "value for money" },
];

const brandList = [...new Set(products.map((p) => p.brand))];

function parseBudget(message: string): number | null {
  const cleaned = message.replace(/,/g, "");
  const patterns = [
    /(?:under|below|less than|upto|up to|within|max|around)\s*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(k|lakh|lac|l)?/i,
    /(?:rs\.?|inr|₹)\s*(\d+(?:\.\d+)?)\s*(k|lakh|lac|l)?/i,
    /(\d+(?:\.\d+)?)\s*(k)\b/i,
  ];
  for (const re of patterns) {
    const m = cleaned.match(re);
    if (!m) continue;
    let value = Number(m[1]);
    const unit = (m[2] ?? "").toLowerCase();
    if (unit === "k") value *= 1000;
    if (unit.startsWith("l")) value *= 100000;
    if (value >= 500) return value;
  }
  return null;
}

function specSnapshot(p: Product): { label: string; value: string }[] {
  const wanted = /chip|processor|display|size|battery|storage|memory|camera|noise|refresh|capacity|tonnage/i;
  return p.specs
    .flatMap((g) => g.rows)
    .filter((r) => wanted.test(r.label))
    .slice(0, 3)
    .map((r) => ({ label: r.label, value: r.value }));
}

function whyItFits(p: Product, budget: number | null, tags: string[], brand: string | null): string {
  const reasons: string[] = [];
  if (brand) reasons.push(`${p.brand} pick`);
  const matched = p.tags.filter((t) => tags.includes(t));
  if (matched.length) reasons.push(`strong on ${matched.slice(0, 2).join(" and ")}`);
  reasons.push(`${p.rating.toFixed(1)}★ from ${p.reviewCount.toLocaleString("en-IN")} ratings`);
  if (budget) reasons.push(`fits your ₹${budget.toLocaleString("en-IN")} budget`);
  return reasons.join(" · ");
}

export function answerShoppingQuery(rawMessage: string): AssistantReply {
  const message = rawMessage.trim();
  if (!message) {
    return {
      message: "Tell me what you're shopping for — a category, a budget, or the way you'll use it.",
      picks: [],
      followUps: ["Best smartphone under ₹20,000", "Noise cancelling headphones for flights", "Gaming laptop under ₹1,50,000"],
      grounded: true,
    };
  }

  const budget = parseBudget(message);
  const category = Object.entries(categoryKeywords).find(([, re]) => re.test(message))?.[0] ?? null;
  const tags = useCaseTags.filter((u) => u.re.test(message)).flatMap((u) => u.tags);
  const mentionedBrand = brandList.find((b) => new RegExp(`\\b${b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(message)) ?? null;

  // Comparison intent: "iPhone 16 vs Galaxy S25"
  const vsMatch = message.match(/([a-z0-9()+\s]+?)\s+(?:vs\.?|versus|or)\s+([a-z0-9()+\s]+)/i);
  if (vsMatch) {
    const find = (text: string) =>
      products.find((p) => {
        const needle = text.trim().toLowerCase();
        return needle.length > 2 && (p.name.toLowerCase().includes(needle) || needle.includes(p.name.toLowerCase()));
      });
    const a = find(vsMatch[1]);
    const b = find(vsMatch[2]);
    if (a && b) {
      return {
        message:
          `Here is a factual comparison of the ${a.name} (${inr(a)}) and the ${b.name} (${inr(b)}), using only catalogue data. ` +
          `The ${a.name} is rated ${a.rating.toFixed(1)}★ across ${a.reviewCount.toLocaleString("en-IN")} ratings; the ${b.name} is ${b.rating.toFixed(1)}★ across ${b.reviewCount.toLocaleString("en-IN")} ratings.`,
        picks: [a, b].map((p) => ({
          slug: p.slug,
          name: p.name,
          brand: p.brand,
          price: priceRange(p).min,
          mrp: p.mrp,
          image: p.image,
          rating: p.rating,
          reviewCount: p.reviewCount,
          why: p.summary,
          specs: specSnapshot(p),
        })),
        followUps: ["Which has the better camera?", "Show me alternatives", "Compare delivery and EMI options"],
        grounded: true,
      };
    }
  }

  let pool = products.slice();

  if (category) {
    const strict = pool.filter((p) => p.category === category);
    if (strict.length >= 2) pool = strict;
  }
  if (mentionedBrand) {
    const strict = pool.filter((p) => p.brand === mentionedBrand);
    if (strict.length) pool = strict;
  }

  if (budget) {
    const within = pool.filter((p) => priceRange(p).min <= budget);
    if (within.length) {
      pool = within;
    } else {
      const cheapest = [...pool].sort((a, b) => priceRange(a).min - priceRange(b).min)[0];
      const scope = category ? `${category} ` : "catalogue ";
      return {
        message: cheapest
          ? `I could not find any ${scope}under ₹${budget.toLocaleString("en-IN")}. The closest option is the ${cheapest.name} at ${inr(cheapest)} — above your budget, so I will not recommend it as a fit. Raise the budget or tell me which feature matters most and I will re-rank.`
          : `I could not find any ${scope}under ₹${budget.toLocaleString("en-IN")}.`,
        picks: [],
        followUps: [
          "Show me the cheapest option",
          "What matters more at this price: battery or camera?",
          "Increase the budget to ₹30,000",
        ],
        grounded: true,
      };
    }
  }

  if (tags.length) {
    const scored = pool
      .map((p) => ({ p, score: p.tags.filter((t) => tags.includes(t)).length }))
      .filter((x) => x.score > 0);
    if (scored.length >= 2) pool = scored.map((x) => x.p);
  }

  pool = sortProducts(pool, budget ? "price-desc" : "featured").slice(0, 3);

  if (!pool.length) {
    return {
      message:
        "I could not find a catalogue match for that combination. Nothing is invented here — tell me a broader budget or category and I'll show what we actually stock.",
      picks: [],
      followUps: ["Smartphones under ₹30,000", "Best value laptops", "Audio under ₹10,000"],
      grounded: true,
    };
  }

  const budgetLabel = budget ? ` under ₹${budget.toLocaleString("en-IN")}` : "";
  const categoryLabel = category ? ` ${category}` : "";
  const intro = mentionedBrand
    ? `Here ${pool.length === 1 ? "is" : "are"} ${pool.length} ${mentionedBrand}${categoryLabel} option${pool.length === 1 ? "" : "s"}${budgetLabel}:`
    : `Here ${pool.length === 1 ? "is" : "are"} ${pool.length}${categoryLabel} pick${pool.length === 1 ? "" : "s"}${budgetLabel}, drawn from the live catalogue:`;

  const reasonParts = [
    tags.length ? `I weighted ${[...new Set(useCaseTags.filter((u) => u.re.test(message)).map((u) => u.label))].join(", ")}` : null,
    "prices, ratings and specifications below come straight from the product records",
  ].filter(Boolean);

  return {
    message: `${intro} ${reasonParts.join(", and ")}.`,
    picks: pool.map((p) => ({
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      price: priceRange(p).min,
      mrp: p.mrp,
      image: p.image,
      rating: p.rating,
      reviewCount: p.reviewCount,
      why: whyItFits(p, budget, tags, mentionedBrand),
      specs: specSnapshot(p),
    })),
    followUps: [
      pool[0] ? `Compare ${pool[0].name} with an alternative` : "Show bestsellers",
      "What is the EMI on these?",
      "Which one has the best camera?",
    ],
    grounded: true,
  };
}

function inr(p: Product) {
  return `₹${priceRange(p).min.toLocaleString("en-IN")}`;
}

export function assistantProduct(slug: string) {
  return getProduct(slug);
}
