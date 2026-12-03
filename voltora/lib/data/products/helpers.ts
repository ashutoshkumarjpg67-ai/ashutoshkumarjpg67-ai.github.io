import type { Product } from "@/lib/types";

export type ProductDraft = Omit<Product, "id" | "brandSlug" | "gallery" | "demo" | "returnWindow"> & {
  gallery?: string[];
  returnWindow?: string;
};

const brandSlugOverrides: Record<string, string> = {
  "Google Pixel": "google",
  "PlayStation": "playstation",
  "Xbox": "xbox",
};

export function p(draft: ProductDraft): Product {
  return {
    ...draft,
    id: draft.slug,
    brandSlug:
      brandSlugOverrides[draft.brand] ?? draft.brand.toLowerCase().replace(/\s+/g, "-"),
    gallery: draft.gallery ?? [draft.image],
    returnWindow: draft.returnWindow ?? "7-day replacement window",
    demo: true,
  };
}
