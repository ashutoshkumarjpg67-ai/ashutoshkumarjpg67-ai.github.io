import { NextResponse } from "next/server";
import { categories } from "@/lib/data/categories";
import { priceRange, searchProducts } from "@/lib/catalog";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").slice(0, 80).trim();

  if (query.length < 2) {
    return NextResponse.json({ products: [], categories: [] });
  }

  const products = searchProducts(query, 6).map((p) => ({
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    image: p.image,
    price: priceRange(p).min,
  }));

  const lower = query.toLowerCase();
  const matchingCategories = categories
    .filter(
      (c) =>
        c.name.toLowerCase().includes(lower) ||
        c.subcategories.some((s) => s.name.toLowerCase().includes(lower))
    )
    .slice(0, 3)
    .map((c) => ({
      name: c.name,
      href: c.subcategories.find((s) => s.name.toLowerCase().includes(lower))
        ? `/c/${c.slug}?sub=${c.subcategories.find((s) => s.name.toLowerCase().includes(lower))!.slug}`
        : `/c/${c.slug}`,
    }));

  return NextResponse.json(
    { products, categories: matchingCategories },
    { headers: { "Cache-Control": "no-store" } }
  );
}
