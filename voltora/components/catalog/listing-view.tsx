import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { PackageSearch, SlidersHorizontal } from "lucide-react";
import type { Facets, SortKey } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { ButtonLink, Breadcrumbs, EmptyState, ToggleChip, cn } from "@/components/ui";
import { ProductCard } from "@/components/product-card";
import { FilterPanel } from "@/components/catalog/filter-panel";
import { ListingToolbar } from "@/components/catalog/listing-toolbar";

type Props = {
  title: string;
  eyebrow?: string;
  description?: string;
  image?: string;
  products: Product[];
  facets: Facets;
  breadcrumbs: { label: string; href?: string }[];
  basePath: string;
  sort: SortKey;
  view: "grid" | "list";
  activeSub?: string;
  subcategories?: { slug: string; name: string }[];
  itemLabel?: string;
  children?: ReactNode;
  clearHref?: string;
};

export function ListingView({
  title,
  eyebrow,
  description,
  image,
  products,
  facets,
  breadcrumbs,
  basePath,
  sort,
  view,
  activeSub,
  subcategories,
  itemLabel = "products",
  children,
  clearHref,
}: Props) {
  return (
    <div className="bg-mist/40">
      <div className="border-b border-line bg-white">
        <div className="wrap py-4">
          <Breadcrumbs items={breadcrumbs} />
        </div>
        <div className="wrap grid items-center gap-6 pb-8 lg:grid-cols-[1fr_320px]">
          <div className="max-w-2xl">
            {eyebrow && <p className="eyebrow text-gold-600">{eyebrow}</p>}
            <h1 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">{title}</h1>
            {description && <p className="mt-2 text-sm leading-6 text-ink-400">{description}</p>}
            <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-400">
              <SlidersHorizontal className="size-3.5" />
              {products.length} {itemLabel} · specifications, stock and prices from the live catalogue
            </p>
          </div>
          {image && (
            <div className="relative hidden aspect-[16/9] overflow-hidden rounded-2xl bg-mist lg:block">
              <Image src={image} alt="" fill sizes="320px" className="object-cover" priority />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/40 to-transparent" />
            </div>
          )}
        </div>

        {subcategories && subcategories.length > 0 && (
          <div className="wrap no-scrollbar flex gap-2 overflow-x-auto pb-4">
            <ToggleChip href={basePath} active={!activeSub}>
              All
            </ToggleChip>
            {subcategories.map((sub) => (
              <ToggleChip
                key={sub.slug}
                href={`${basePath}?sub=${sub.slug}`}
                active={activeSub === sub.slug}
              >
                {sub.name}
              </ToggleChip>
            ))}
          </div>
        )}
      </div>

      <div className="wrap py-8">
        <div className="grid gap-8 lg:grid-cols-[248px_1fr]">
          <div>
            <div className="lg:sticky lg:top-32">
              <FilterPanel facets={facets} />
            </div>
          </div>
          <div>
            <ListingToolbar count={products.length} sort={sort} view={view} label={itemLabel} />
            {children}
            {products.length === 0 ? (
              <div className="mt-6">
                <EmptyState
                  icon={<PackageSearch className="size-6" />}
                  title="No products match those filters"
                  description="Try removing a filter or widening the price range. The catalogue itself is small and curated, so a narrow combination can empty out quickly."
                  action={
                    <ButtonLink href={clearHref ?? basePath} variant="primary">
                      Clear filters
                    </ButtonLink>
                  }
                />
              </div>
            ) : (
              <div
                className={cn(
                  "mt-5",
                  view === "grid" ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3" : "flex flex-col gap-4"
                )}
              >
                {products.map((product) => (
                  <ProductCard key={product.slug} product={product} view={view} />
                ))}
              </div>
            )}

            {products.length > 0 && (
              <div className="mt-10 rounded-2xl border border-line bg-white p-6">
                <h2 className="text-lg font-semibold text-ink-900">Buying {title.toLowerCase()} on Ashutosh Electronics</h2>
                <div className="mt-2 grid gap-4 text-sm leading-6 text-ink-500 sm:grid-cols-2">
                  <p>
                    Every listing shows the exact price, MRP, stock position and delivery estimate before you add
                    to cart. Filter by brand, memory, storage or rating to narrow the shortlist, then compare up to
                    four products side by side.
                  </p>
                  <p>
                    Prices are inclusive of GST with a business invoice available at checkout. No-cost EMI options
                    are shown on the product page, and every order carries a 7-day replacement window with pickup.
                    <Link href="/support" className="ml-1 font-semibold text-volt-600 hover:text-volt-700">
                      Read the support policy
                    </Link>
                    .
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
