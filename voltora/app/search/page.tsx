import type { Metadata } from "next";
import { buildFacets, filterProducts, products, searchProducts, sortProducts } from "@/lib/catalog";
import { readListingParams } from "@/lib/listing";
import { ListingView } from "@/components/catalog/listing-view";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const raw = await searchParams;
  const query = typeof raw.q === "string" ? raw.q : Array.isArray(raw.q) ? raw.q[0] : "";
  return {
    title: query ? `Search results for “${query}”` : "All products",
    description: query
      ? `Products matching “${query}” across the Ashutosh Electronics catalogue.`
      : "Browse the full Ashutosh Electronics electronics catalogue with filters for brand, price, storage and rating.",
    robots: { index: !query, follow: true },
  };
}

export default async function SearchPage({ searchParams }: Props) {
  const raw = await searchParams;
  const { filters, sort, view } = readListingParams(raw);
  const query = filters.q ?? "";

  const base = query ? searchProducts(query, 60) : products;
  const facets = buildFacets(base);
  const filtered = sortProducts(filterProducts(base, filters), sort);

  return (
    <ListingView
      eyebrow={query ? "Search" : "Catalogue"}
      title={query ? `Results for “${query}”` : "Every product we stock"}
      description={
        query
          ? "Ranked by relevance to your search. Use the filters to narrow by brand, price, memory or rating."
          : "A deliberately small catalogue across phones, computing, audio, TV, gaming, appliances and accessories."
      }
      products={filtered}
      facets={facets}
      breadcrumbs={[{ label: "Home", href: "/" }, { label: query ? "Search" : "All products" }]}
      basePath="/search"
      sort={sort}
      view={view}
      activeSub={filters.sub}
      clearHref={query ? `/search?q=${encodeURIComponent(query)}` : "/search"}
    />
  );
}
