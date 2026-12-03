import { NextResponse } from "next/server";
import { getProduct } from "@/lib/catalog";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slugs = (searchParams.get("slugs") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 10);

  const products = slugs.map((slug) => getProduct(slug)).filter((p) => Boolean(p));

  return NextResponse.json({ products }, { headers: { "Cache-Control": "private, max-age=30" } });
}
