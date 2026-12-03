"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, SlidersHorizontal, Star, X } from "lucide-react";
import type { Facets } from "@/lib/catalog";
import { formatINR } from "@/lib/format";
import { Button, cn } from "@/components/ui";

function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-line py-4 last:border-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-ink-800">{title}</span>
        <ChevronDown className={cn("size-4 text-ink-400 transition", open && "rotate-180")} />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

function CheckRow({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count?: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="group flex cursor-pointer items-center gap-2.5 rounded-md px-1 py-1.5 text-[13px] text-ink-600 transition hover:text-ink-900">
      <span
        className={cn(
          "flex size-4 shrink-0 items-center justify-center rounded border transition",
          checked ? "border-ink-900 bg-ink-900 text-white" : "border-ink-300 bg-white group-hover:border-ink-900"
        )}
      >
        {checked && (
          <svg viewBox="0 0 10 10" className="size-2.5" aria-hidden="true">
            <path d="M1 5.2 3.6 7.8 9 2.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        )}
      </span>
      <input type="checkbox" checked={checked} onChange={onChange} className="sr-only" />
      <span className="flex-1">{label}</span>
      {typeof count === "number" && <span className="text-[11px] text-ink-300">{count}</span>}
    </label>
  );
}

export function FilterPanel({ facets, maxPrice }: { facets: Facets; maxPrice?: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [minInput, setMinInput] = useState(searchParams.get("min") ?? "");
  const [maxInput, setMaxInput] = useState(searchParams.get("max") ?? "");

  const values = (key: string) => (searchParams.get(key) ?? "").split(",").filter(Boolean);

  const apply = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams.toString());
    if (!value) next.delete(key);
    else next.set(key, value);
    router.push(next.size ? `${pathname}?${next.toString()}` : pathname, { scroll: false });
  };

  const toggle = (key: string, value: string) => {
    const current = values(key);
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    apply(key, next.join(",") || null);
  };

  const clearAll = () => {
    const next = new URLSearchParams();
    const sort = searchParams.get("sort");
    const q = searchParams.get("q");
    if (sort) next.set("sort", sort);
    if (q) next.set("q", q);
    setMinInput("");
    setMaxInput("");
    router.push(next.size ? `${pathname}?${next.toString()}` : pathname, { scroll: false });
  };

  const activeCount =
    ["brand", "storage", "ram", "color", "rating", "discount", "screen", "min", "max", "instock", "sub"].reduce(
      (sum, key) => sum + values(key).length,
      0
    );

  const body = (
    <div className="text-ink-900">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <p className="flex items-center gap-1.5 text-sm font-semibold">
          <SlidersHorizontal className="size-4" /> Filters
          {activeCount > 0 && (
            <span className="rounded-full bg-ink-900 px-1.5 py-0.5 text-[10px] text-white">{activeCount}</span>
          )}
        </p>
        {activeCount > 0 && (
          <button type="button" onClick={clearAll} className="text-xs font-semibold text-volt-600 hover:text-volt-700">
            Clear all
          </button>
        )}
      </div>

      <Section title="Availability">
        <CheckRow
          label="In stock only"
          checked={searchParams.get("instock") === "1"}
          onChange={() => apply("instock", searchParams.get("instock") === "1" ? null : "1")}
        />
      </Section>

      {facets.brands.length > 1 && (
        <Section title="Brand">
          <div className="max-h-52 space-y-0.5 overflow-auto pr-1">
            {facets.brands.map((brand) => (
              <CheckRow
                key={brand.slug}
                label={brand.name}
                count={brand.count}
                checked={values("brand").includes(brand.slug)}
                onChange={() => toggle("brand", brand.slug)}
              />
            ))}
          </div>
        </Section>
      )}

      <Section title="Price">
        <div className="flex items-center gap-2">
          <input
            inputMode="numeric"
            value={minInput}
            onChange={(event) => setMinInput(event.target.value.replace(/\D/g, ""))}
            placeholder={formatINR(facets.min).replace("₹", "")}
            aria-label="Minimum price"
            className="h-9 w-full rounded-lg border border-line px-2.5 text-xs outline-none focus:border-volt-500"
          />
          <span className="text-ink-300">–</span>
          <input
            inputMode="numeric"
            value={maxInput}
            onChange={(event) => setMaxInput(event.target.value.replace(/\D/g, ""))}
            placeholder={formatINR(maxPrice ?? facets.max).replace("₹", "")}
            aria-label="Maximum price"
            className="h-9 w-full rounded-lg border border-line px-2.5 text-xs outline-none focus:border-volt-500"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            const next = new URLSearchParams(searchParams.toString());
            if (minInput) next.set("min", minInput);
            else next.delete("min");
            if (maxInput) next.set("max", maxInput);
            else next.delete("max");
            router.push(next.size ? `${pathname}?${next.toString()}` : pathname, { scroll: false });
          }}
          className="mt-2 h-8 w-full rounded-lg bg-mist text-xs font-semibold text-ink-800 transition hover:bg-line"
        >
          Apply price
        </button>
      </Section>

      <Section title="Customer rating">
        {[4, 3].map((rating) => (
          <CheckRow
            key={rating}
            label={`${rating}★ & above`}
            checked={searchParams.get("rating") === String(rating)}
            onChange={() => apply("rating", searchParams.get("rating") === String(rating) ? null : String(rating))}
          />
        ))}
        <p className="mt-1 flex items-center gap-1 px-1 text-[11px] text-ink-300">
          <Star className="size-3" /> Verified buyer ratings only
        </p>
      </Section>

      <Section title="Discount" defaultOpen={false}>
        <div className="flex flex-wrap gap-2">
          {[10, 20, 30].map((discount) => (
            <button
              key={discount}
              type="button"
              onClick={() => apply("discount", searchParams.get("discount") === String(discount) ? null : String(discount))}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition",
                searchParams.get("discount") === String(discount)
                  ? "border-ink-900 bg-ink-900 text-white"
                  : "border-line text-ink-600 hover:border-ink-900/40"
              )}
            >
              {discount}% or more
            </button>
          ))}
        </div>
      </Section>

      {facets.storage.length > 0 && (
        <Section title="Storage">
          <div className="flex flex-wrap gap-1.5">
            {facets.storage.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => toggle("storage", option)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] font-medium transition",
                  values("storage").includes(option)
                    ? "border-ink-900 bg-ink-900 text-white"
                    : "border-line text-ink-600 hover:border-ink-900/40"
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </Section>
      )}

      {facets.ram.length > 0 && (
        <Section title="Memory" defaultOpen={false}>
          <div className="flex flex-wrap gap-1.5">
            {facets.ram.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => toggle("ram", option)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] font-medium transition",
                  values("ram").includes(option)
                    ? "border-ink-900 bg-ink-900 text-white"
                    : "border-line text-ink-600 hover:border-ink-900/40"
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </Section>
      )}

      {facets.colors.length > 0 && (
        <Section title="Colour" defaultOpen={false}>
          <div className="flex flex-wrap gap-2">
            {facets.colors.slice(0, 14).map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => toggle("color", color.toLowerCase())}
                title={color}
                aria-label={`Filter by ${color}`}
                aria-pressed={values("color").includes(color.toLowerCase())}
                className={cn(
                  "size-7 rounded-full border-2 transition",
                  values("color").includes(color.toLowerCase()) ? "border-ink-900" : "border-line hover:border-ink-400"
                )}
                style={{ backgroundColor: colorToHex(color) }}
              />
            ))}
          </div>
        </Section>
      )}

      <Section title="Screen size" defaultOpen={false}>
        <div className="flex flex-wrap gap-1.5">
          {["6", "13", "27", "43", "55"].map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => apply("screen", searchParams.get("screen") === size ? null : size)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-medium transition",
                searchParams.get("screen") === size
                  ? "border-ink-900 bg-ink-900 text-white"
                  : "border-line text-ink-600 hover:border-ink-900/40"
              )}
            >
              {size}&quot;+
            </button>
          ))}
        </div>
      </Section>
    </div>
  );

  return (
    <>
      <div className="lg:hidden">
        <Button variant="outline" size="sm" onClick={() => setOpen(true)} className="gap-1.5">
          <SlidersHorizontal className="size-4" /> Filters
          {activeCount > 0 && <span className="rounded-full bg-ink-900 px-1.5 text-[10px] text-white">{activeCount}</span>}
        </Button>
      </div>
      <aside className="hidden lg:block">{body}</aside>

      {open && (
        <div className="fixed inset-0 z-[94] flex lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative ml-auto flex h-full w-[88%] max-w-sm flex-col bg-white">
            <div className="flex items-center justify-between border-b border-line p-4">
              <p className="font-semibold">Refine results</p>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close filters" className="rounded-full p-2 text-ink-500 hover:bg-mist">
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto px-4">{body}</div>
            <div className="border-t border-line p-4">
              <Button className="w-full" onClick={() => setOpen(false)}>
                Show results
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function colorToHex(name: string): string {
  const map: Record<string, string> = {
    black: "#232427", "titanium black": "#2f3033", white: "#efefec", grey: "#6f7377",
    graphite: "#4b4d51", silver: "#c9cacb", blue: "#4d7fc4", navy: "#3c4c68",
    green: "#6b8a72", red: "#a63a3a", gold: "#c9a86a", pink: "#ecc4cb",
    purple: "#b3a4c9", teal: "#8fb9b4", orange: "#c4794f", yellow: "#d8b64a",
    "midnight black": "#2c2c30", "space black": "#2b2c2f", "matte black": "#2a2b2e",
  };
  return map[name.toLowerCase()] ?? "#c9cbd0";
}
