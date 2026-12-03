"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LayoutGrid, List } from "lucide-react";
import { sortOptions, type SortKey } from "@/lib/catalog";
import { cn } from "@/components/ui";

export function ListingToolbar({
  count,
  sort,
  view,
  label,
}: {
  count: number;
  sort: SortKey;
  view: "grid" | "list";
  label: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const withParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    return `${pathname}${next.size ? `?${next.toString()}` : ""}`;
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
      <p className="text-sm text-ink-500">
        <span className="font-semibold text-ink-900">{count}</span> {label}
      </p>
      <div className="flex items-center gap-2">
        <label htmlFor="sort" className="sr-only">
          Sort products
        </label>
        <select
          id="sort"
          value={sort}
          onChange={(event) => router.push(withParam("sort", event.target.value), { scroll: false })}
          className="h-9 rounded-lg border border-line bg-white px-2.5 text-xs font-medium text-ink-800 outline-none transition hover:border-ink-400 focus:border-volt-500"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              Sort: {option.label}
            </option>
          ))}
        </select>
        <div className="hidden items-center gap-1 rounded-lg border border-line p-0.5 sm:flex">
          <button
            type="button"
            onClick={() => router.push(withParam("view", null), { scroll: false })}
            aria-label="Grid view"
            aria-pressed={view === "grid"}
            className={cn("rounded-md p-1.5 transition", view === "grid" ? "bg-ink-900 text-white" : "text-ink-500 hover:bg-mist")}
          >
            <LayoutGrid className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => router.push(withParam("view", "list"), { scroll: false })}
            aria-label="List view"
            aria-pressed={view === "list"}
            className={cn("rounded-md p-1.5 transition", view === "list" ? "bg-ink-900 text-white" : "text-ink-500 hover:bg-mist")}
          >
            <List className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
