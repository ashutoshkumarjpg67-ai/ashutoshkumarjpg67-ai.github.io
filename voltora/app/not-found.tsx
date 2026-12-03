import Link from "next/link";
import { Compass, Search } from "lucide-react";
import { ButtonLink } from "@/components/ui";
import { categories } from "@/lib/data/categories";

export default function NotFound() {
  return (
    <div className="wrap py-20 text-center">
      <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-mist text-ink-500">
        <Compass className="size-7" />
      </span>
      <p className="eyebrow mt-6 text-gold-600">404 · Page not found</p>
      <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">This shelf is empty</h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-500">
        The page you followed does not exist. The catalogue, categories and support pages below are all still in stock.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <ButtonLink href="/">Back to home</ButtonLink>
        <ButtonLink href="/search" variant="outline">
          <Search className="size-4" /> Search products
        </ButtonLink>
      </div>
      <div className="mx-auto mt-10 flex max-w-2xl flex-wrap justify-center gap-2">
        {categories.map((category) => (
          <Link
            key={category.slug}
            href={`/c/${category.slug}`}
            className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink-600 transition hover:border-ink-900 hover:text-ink-900"
          >
            {category.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
