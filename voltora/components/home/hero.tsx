import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { ButtonLink } from "@/components/ui";
import { products } from "@/lib/catalog";

const trust = [
  { icon: Truck, title: "Next-day delivery", copy: "On 12,000+ PIN codes" },
  { icon: RotateCcw, title: "7-day replacement", copy: "Pickup arranged by us" },
  { icon: ShieldCheck, title: "Genuine, sealed stock", copy: "Full brand warranty" },
  { icon: BadgeCheck, title: "No-cost EMI", copy: "From ₹1,667/month" },
];

export function Hero() {
  const averageRating = (products.reduce((sum, product) => sum + product.rating, 0) / products.length).toFixed(1);
  const averageDelivery = Math.round(
    products.reduce((sum, product) => sum + product.deliveryDays, 0) / products.length
  );

  return (
    <section className="relative bg-ink-950">
      <div className="relative min-h-[540px] overflow-hidden lg:min-h-[600px]">
        <Image
          src="/img/hero-flagship.jpg"
          alt="Three flagship smartphones lit against a deep navy backdrop"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[65%_center] opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-transparent" />

        <div className="wrap relative flex min-h-[540px] flex-col justify-center py-14 lg:min-h-[600px] lg:py-20">
          <div className="max-w-xl animate-[fade-up_0.7s_cubic-bezier(0.22,1,0.36,1)]">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-300 backdrop-blur">
              <span className="size-1.5 rounded-full bg-gold-400" />
              New season · Flagship 2025
            </span>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.05] text-white sm:text-5xl lg:text-[64px]">
              Technology,
              <span className="block bg-gradient-to-r from-gold-100 via-gold-400 to-gold-600 bg-clip-text text-transparent">
                chosen carefully.
              </span>
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-white/65 sm:text-base">
              Every phone, laptop and pair of headphones on Ashutosh Electronics is picked for build quality, real-world
              performance and support that answers. Clear specifications. Honest prices.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/c/smartphones" variant="gold" size="lg" className="group">
                Shop smartphones
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </ButtonLink>
              <ButtonLink
                href="/c/laptops"
                size="lg"
                className="border border-white/20 bg-white/5 text-white backdrop-blur hover:bg-white/10"
              >
                Explore laptops
              </ButtonLink>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6">
              {[
                { k: String(products.length), v: "Products curated" },
                { k: `${averageRating}★`, v: "Average rating" },
                { k: `${averageDelivery} days`, v: "Avg. delivery" },
              ].map((stat) => (
                <div key={stat.v}>
                  <dt className="font-display text-xl font-semibold text-white">{stat.k}</dt>
                  <dd className="mt-0.5 text-[11px] uppercase tracking-wider text-white/40">{stat.v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <Link
            href="/p/oneplus-13"
            className="absolute bottom-8 right-0 hidden w-64 items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-md transition hover:bg-white/15 lg:flex"
          >
            <span className="relative size-14 shrink-0 overflow-hidden rounded-xl">
              <Image src="/img/cat-phone.jpg" alt="" fill sizes="56px" className="object-cover" />
            </span>
            <span className="min-w-0">
              <span className="block text-[10px] uppercase tracking-[0.16em] text-gold-300">Trending now</span>
              <span className="mt-0.5 block truncate text-sm font-semibold text-white">OnePlus 13</span>
              <span className="text-xs text-white/60">₹69,999 · 6000mAh</span>
            </span>
          </Link>
        </div>
      </div>

      <div className="wrap relative z-10 -mt-8 pb-2 sm:-mt-10">
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line shadow-card lg:grid-cols-4">
          {trust.map(({ icon: Icon, title, copy }) => (
            <li key={title} className="flex items-center gap-3 bg-white px-4 py-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-mist text-volt-600">
                <Icon className="size-4" />
              </span>
              <span>
                <span className="block text-[13px] font-semibold text-ink-900">{title}</span>
                <span className="block text-[11px] text-ink-400">{copy}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
