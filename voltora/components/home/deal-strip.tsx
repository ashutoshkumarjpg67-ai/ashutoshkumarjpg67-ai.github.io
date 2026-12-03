"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Flame, Timer } from "lucide-react";
import { topDeals } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";

function pad(value: number) {
  return value.toString().padStart(2, "0");
}

export function DealStrip() {
  const [remaining, setRemaining] = useState<{ h: string; m: string; s: string } | null>(null);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, end.getTime() - now.getTime());
      setRemaining({
        h: pad(Math.floor(diff / 3_600_000)),
        m: pad(Math.floor((diff % 3_600_000) / 60_000)),
        s: pad(Math.floor((diff % 60_000) / 1000)),
      });
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const deals = topDeals(4);

  return (
    <section className="wrap py-12 sm:py-16" aria-labelledby="deals-heading">
      <div className="overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-gold-50 via-white to-mist">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold-100 px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-ink-950 text-gold-400">
              <Flame className="size-5" />
            </span>
            <div>
              <p className="eyebrow text-gold-600">Limited time</p>
              <h2 id="deals-heading" className="text-xl font-semibold text-ink-900">
                Today&apos;s exclusive deals
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 text-xs font-medium text-ink-500 sm:flex">
              <Timer className="size-4" /> Ends in
            </span>
            <div className="flex items-center gap-1.5" aria-live="off">
              {[
                { label: "hours", value: remaining?.h ?? "--" },
                { label: "min", value: remaining?.m ?? "--" },
                { label: "sec", value: remaining?.s ?? "--" },
              ].map((unit, i) => (
                <span key={unit.label} className="flex items-center gap-1.5">
                  <span className="flex min-w-11 flex-col items-center rounded-lg bg-ink-950 px-2 py-1.5 text-white">
                    <span className="font-display text-base font-semibold tabular-nums">{unit.value}</span>
                    <span className="text-[9px] uppercase tracking-wider text-white/50">{unit.label}</span>
                  </span>
                  {i < 2 && <span className="text-ink-300">:</span>}
                </span>
              ))}
            </div>
            <Link href="/search?sort=discount" className="text-xs font-semibold text-ink-900 hover:text-volt-600">
              All deals →
            </Link>
          </div>
        </div>
        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-4">
          {deals.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
