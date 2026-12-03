import type { Filters, SortKey } from "@/lib/catalog";

export type RawParams = Record<string, string | string[] | undefined>;

const VALID_SORTS: SortKey[] = ["featured", "price-asc", "price-desc", "newest", "rating", "discount"];

function single(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[value.length - 1];
  return value;
}

function list(value: string | string[] | undefined): string[] | undefined {
  const raw = single(value);
  if (!raw) return undefined;
  const items = raw.split(",").map((v) => v.trim()).filter(Boolean);
  return items.length ? items : undefined;
}

function number(value: string | string[] | undefined): number | undefined {
  const raw = single(value);
  if (!raw) return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function readListingParams(params: RawParams) {
  const filters: Filters = {
    q: single(params.q)?.slice(0, 80),
    sub: single(params.sub),
    brand: list(params.brand),
    min: number(params.min),
    max: number(params.max),
    storage: list(params.storage),
    ram: list(params.ram),
    rating: number(params.rating),
    inStock: single(params.instock) === "1",
    discount: number(params.discount),
    color: list(params.color),
    screen: single(params.screen),
  };

  const requested = single(params.sort);
  const sort: SortKey = VALID_SORTS.includes(requested as SortKey) ? (requested as SortKey) : "featured";
  const view: "grid" | "list" = single(params.view) === "list" ? "list" : "grid";

  return { filters, sort, view };
}

export function activeFilterCount(filters: Filters): number {
  let count = 0;
  if (filters.brand?.length) count += filters.brand.length;
  if (filters.storage?.length) count += filters.storage.length;
  if (filters.ram?.length) count += filters.ram.length;
  if (filters.color?.length) count += filters.color.length;
  if (typeof filters.min === "number" || typeof filters.max === "number") count += 1;
  if (typeof filters.rating === "number") count += 1;
  if (typeof filters.discount === "number") count += 1;
  if (filters.inStock) count += 1;
  if (filters.screen) count += 1;
  if (filters.sub) count += 1;
  return count;
}
