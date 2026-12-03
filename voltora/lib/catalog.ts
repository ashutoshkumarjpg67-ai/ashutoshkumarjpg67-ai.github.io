import type { Product } from "@/lib/types";
import { phoneProducts } from "@/lib/data/products/phones";
import { computingProducts } from "@/lib/data/products/computing";
import { lifestyleProducts } from "@/lib/data/products/lifestyle";

export const products: Product[] = [...phoneProducts, ...computingProducts, ...lifestyleProducts];

export const productBySlug = new Map(products.map((p) => [p.slug, p]));

export function getProduct(slug: string): Product | undefined {
  return productBySlug.get(slug);
}

export function productsInCategory(category: string): Product[] {
  return products.filter((p) => p.category === category);
}

export function priceRange(p: Product): { min: number; max: number } {
  const prices = p.variants?.length ? p.variants.map((v) => v.price) : [p.price];
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

export function storageOptions(p: Product): string[] {
  return (p.variants ?? [])
    .map((v) => v.label.match(/(\d+)\s?(GB|TB)/i)?.[0])
    .filter((v): v is string => Boolean(v));
}

export function ramOptions(p: Product): string[] {
  const found = new Set<string>();
  for (const v of p.variants ?? []) {
    const prefix = v.label.match(/^(\d+)\s?GB\s*\//);
    if (prefix) found.add(`${prefix[1]}GB`);
  }
  for (const group of p.specs) {
    for (const row of group.rows) {
      if (/^memory$|^ram$/i.test(row.label)) {
        const m = row.value.match(/(\d+)\s?GB/gi);
        m?.forEach((x) => found.add(x.replace(/\s/g, "").toUpperCase()));
      }
    }
  }
  return [...found];
}

export function screenInches(p: Product): number | null {
  for (const group of p.specs) {
    for (const row of group.rows) {
      if (/size|display/i.test(row.label)) {
        const m = row.value.match(/(\d+(?:\.\d+)?)\s*(?:-|\s)?inch/i);
        if (m) return Number(m[1]);
      }
    }
  }
  return null;
}

export type Filters = {
  q?: string;
  sub?: string;
  brand?: string[];
  min?: number;
  max?: number;
  storage?: string[];
  ram?: string[];
  rating?: number;
  inStock?: boolean;
  discount?: number;
  color?: string[];
  screen?: string;
  category?: string;
};

export function searchScore(p: Product, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const haystack = [p.name, p.brand, p.category, p.subcategory, p.summary, ...p.tags, ...p.highlights]
    .join(" ")
    .toLowerCase();
  let score = 0;
  for (const token of q.split(/\s+/)) {
    if (token.length < 2) continue;
    if (p.name.toLowerCase().includes(token)) score += 6;
    else if (p.brand.toLowerCase().includes(token)) score += 4;
    else if (haystack.includes(token)) score += 2;
    else return 0;
  }
  return score;
}

export function searchProducts(query: string, limit = 24): Product[] {
  return products
    .map((p) => ({ p, score: searchScore(p, query) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.p.popularity - a.p.popularity)
    .slice(0, limit)
    .map((x) => x.p);
}

export function filterProducts(list: Product[], f: Filters): Product[] {
  let result = list;

  if (f.q) {
    const scored = result
      .map((p) => ({ p, score: searchScore(p, f.q as string) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);
    result = scored.map((x) => x.p);
  }
  if (f.sub) result = result.filter((p) => p.subcategory === f.sub);
  if (f.category) result = result.filter((p) => p.category === f.category);
  if (f.brand?.length) {
    const set = new Set(f.brand);
    result = result.filter((p) => set.has(p.brandSlug));
  }
  if (typeof f.min === "number") result = result.filter((p) => priceRange(p).min >= f.min!);
  if (typeof f.max === "number") result = result.filter((p) => priceRange(p).min <= f.max!);
  if (f.storage?.length) {
    const set = new Set(f.storage);
    result = result.filter((p) => storageOptions(p).some((s) => set.has(s)));
  }
  if (f.ram?.length) {
    const set = new Set(f.ram);
    result = result.filter((p) => ramOptions(p).some((r) => set.has(r)));
  }
  if (typeof f.rating === "number") result = result.filter((p) => p.rating >= f.rating!);
  if (f.inStock) result = result.filter((p) => p.stock > 0);
  if (typeof f.discount === "number") {
    result = result.filter((p) => {
      const { min } = priceRange(p);
      return p.mrp > 0 && ((p.mrp - min) / p.mrp) * 100 >= f.discount!;
    });
  }
  if (f.color?.length) {
    const set = new Set(f.color.map((c) => c.toLowerCase()));
    result = result.filter((p) => p.colors.some((c) => set.has(c.name.toLowerCase())));
  }
  if (f.screen) {
    const min = Number(f.screen);
    if (min) result = result.filter((p) => (screenInches(p) ?? 0) >= min);
  }
  return result;
}

export type SortKey = "featured" | "price-asc" | "price-desc" | "newest" | "rating" | "discount";

export const sortOptions: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Popularity" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "newest", label: "Newest arrivals" },
  { value: "rating", label: "Highest rated" },
  { value: "discount", label: "Best discounts" },
];

export function sortProducts(list: Product[], sort: SortKey = "featured"): Product[] {
  const copy = [...list];
  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => priceRange(a).min - priceRange(b).min);
    case "price-desc":
      return copy.sort((a, b) => priceRange(b).min - priceRange(a).min);
    case "newest":
      return copy.sort((a, b) => +new Date(b.releaseDate) - +new Date(a.releaseDate));
    case "rating":
      return copy.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case "discount":
      return copy.sort((a, b) => {
        const da = (a.mrp - priceRange(a).min) / a.mrp;
        const db = (b.mrp - priceRange(b).min) / b.mrp;
        return db - da;
      });
    default:
      return copy.sort((a, b) => b.popularity - a.popularity);
  }
}

export type Facets = {
  brands: { slug: string; name: string; count: number }[];
  storage: string[];
  ram: string[];
  colors: string[];
  min: number;
  max: number;
};

export function buildFacets(list: Product[]): Facets {
  const brandMap = new Map<string, { slug: string; name: string; count: number }>();
  const storage = new Set<string>();
  const ram = new Set<string>();
  const colors = new Set<string>();
  let min = Infinity;
  let max = 0;

  for (const p of list) {
    const entry = brandMap.get(p.brandSlug) ?? { slug: p.brandSlug, name: p.brand, count: 0 };
    entry.count += 1;
    brandMap.set(p.brandSlug, entry);
    storageOptions(p).forEach((s) => storage.add(s));
    ramOptions(p).forEach((r) => ram.add(r));
    p.colors.forEach((c) => colors.add(c.name));
    const range = priceRange(p);
    min = Math.min(min, range.min);
    max = Math.max(max, range.max);
  }

  return {
    brands: [...brandMap.values()].sort((a, b) => b.count - a.count),
    storage: [...storage].sort((a, b) => parseInt(a) - parseInt(b)),
    ram: [...ram].sort((a, b) => parseInt(a) - parseInt(b)),
    colors: [...colors].sort(),
    min: Number.isFinite(min) ? Math.floor(min / 1000) * 1000 : 0,
    max: Math.ceil(max / 1000) * 1000 || 200000,
  };
}

export const bestsellers = (n = 8) => sortProducts(products, "featured").slice(0, n);

export const trending = (n = 8) =>
  [...products].sort((a, b) => b.rating * 20 + b.reviewCount / 500 - (a.rating * 20 + a.reviewCount / 500)).slice(0, n);

export const newArrivals = (n = 8) => sortProducts(products, "newest").slice(0, n);

export const topDeals = (n = 8) =>
  [...products]
    .filter((p) => (p.mrp - priceRange(p).min) / p.mrp >= 0.12)
    .sort((a, b) => (b.mrp - priceRange(b).min) / b.mrp - (a.mrp - priceRange(a).min) / a.mrp)
    .slice(0, n);

export function relatedProducts(product: Product, n = 6): Product[] {
  return products
    .filter((p) => p.slug !== product.slug)
    .map((p) => {
      let score = 0;
      if (p.category === product.category) score += 5;
      if (p.brandSlug === product.brandSlug) score += 3;
      if (p.subcategory === product.subcategory) score += 2;
      const overlap = p.tags.filter((t) => product.tags.includes(t)).length;
      score += overlap;
      const priceDelta = Math.abs(p.price - product.price) / Math.max(product.price, 1);
      score += priceDelta < 0.35 ? 2 : 0;
      return { p, score };
    })
    .sort((a, b) => b.score - a.score || b.p.popularity - a.p.popularity)
    .slice(0, n)
    .map((x) => x.p);
}

export function boughtTogether(product: Product, n = 3): Product[] {
  const complementary: Record<string, string[]> = {
    smartphones: ["accessories"],
    laptops: ["computers", "accessories"],
    computers: ["accessories", "computers"],
    tv: ["audio"],
    audio: ["accessories"],
    gaming: ["accessories", "computers"],
    appliances: ["accessories"],
    accessories: ["smartphones"],
  };
  const cats = complementary[product.category] ?? [];
  return products
    .filter((p) => p.slug !== product.slug && cats.includes(p.category))
    .filter((p) => p.category !== product.category || p.subcategory !== product.subcategory)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, n);
}

export function priceBoundsFor(list: Product[]): { min: number; max: number } {
  const facets = buildFacets(list);
  return { min: facets.min, max: facets.max };
}
