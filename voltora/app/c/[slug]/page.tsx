import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categories, getCategory } from "@/lib/data/categories";
import { buildFacets, filterProducts, productsInCategory, sortProducts } from "@/lib/catalog";
import { readListingParams } from "@/lib/listing";
import { ListingView } from "@/components/catalog/listing-view";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return { title: "Category not found" };
  return {
    title: `${category.name} — ${category.tagline}`,
    description: category.blurb,
    alternates: { canonical: `/c/${category.slug}` },
    openGraph: {
      title: `${category.name} · Ashutosh Electronics`,
      description: category.blurb,
      images: [{ url: category.image, width: 1184, height: 880, alt: category.name }],
    },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const raw = await searchParams;
  const category = getCategory(slug);
  if (!category) notFound();

  const { filters, sort, view } = readListingParams(raw);
  const scoped = productsInCategory(category.slug);
  const facets = buildFacets(scoped);
  const filtered = sortProducts(filterProducts(scoped, filters), sort);

  return (
    <ListingView
      eyebrow="Department"
      title={category.name}
      description={category.blurb}
      image={category.image}
      products={filtered}
      facets={facets}
      breadcrumbs={[{ label: "Home", href: "/" }, { label: category.name }]}
      basePath={`/c/${category.slug}`}
      sort={sort}
      view={view}
      activeSub={filters.sub}
      subcategories={category.subcategories}
      clearHref={`/c/${category.slug}`}
    />
  );
}
