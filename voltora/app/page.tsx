import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BadgeIndianRupee, Quote, Sparkles, Star } from "lucide-react";
import { categories } from "@/lib/data/categories";
import { brands } from "@/lib/data/brands";
import { testimonials } from "@/lib/data/content";
import { newArrivals, bestsellers, products, trending } from "@/lib/catalog";
import { Hero } from "@/components/home/hero";
import { DealStrip } from "@/components/home/deal-strip";
import { RecentlyViewed } from "@/components/home/recently-viewed";
import { NewsletterForm } from "@/components/newsletter-form";
import { ProductCard } from "@/components/product-card";
import { SectionHeading, StarRating } from "@/components/ui";

export default function HomePage() {
  const launches = products
    .filter((p) => p.category === "smartphones")
    .sort((a, b) => +new Date(b.releaseDate) - +new Date(a.releaseDate))
    .slice(0, 4);
  const trendingItems = trending(8);
  const bestsellersList = bestsellers(8);
  const freshArrivals = newArrivals(4);

  return (
    <>
      <Hero />

      <section className="wrap py-12 sm:py-16" aria-labelledby="categories-heading">
        <SectionHeading
          eyebrow="Shop by category"
          title="Built around what you actually buy"
          description="Eight focused departments, curated instead of endless. Every listing has real specifications and stock."
          href="/search"
          linkLabel="All products"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
          {categories.map((category, i) => (
            <Link
              key={category.slug}
              href={`/c/${category.slug}`}
              className={`group relative overflow-hidden rounded-2xl bg-ink-900 ${i === 0 ? "sm:col-span-2 sm:row-span-2" : ""}`}
            >
              <div className={`relative ${i === 0 ? "aspect-[4/3] sm:aspect-square" : "aspect-[4/3]"}`}>
                <Image
                  src={category.image}
                  alt=""
                  fill
                  sizes={i === 0 ? "(max-width: 640px) 100vw, 50vw" : "(max-width: 640px) 50vw, 25vw"}
                  className="object-cover opacity-90 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4">
                  <div>
                    <h3 className="font-display text-base font-semibold text-white sm:text-lg">{category.name}</h3>
                    <p className="mt-0.5 text-[11px] leading-4 text-white/60">{category.tagline}</p>
                  </div>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/25 text-white transition group-hover:bg-white group-hover:text-ink-900">
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <DealStrip />

      <section className="wrap py-12 sm:py-16" aria-labelledby="launches-heading">
        <SectionHeading
          eyebrow="Just landed"
          title="Featured smartphone launches"
          description="The newest flagships, with colour, storage and launch pricing clearly laid out."
          href="/c/smartphones?sort=newest"
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {launches.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      <section aria-labelledby="brands-heading" className="border-y border-line bg-mist/60">
        <div className="wrap py-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow text-gold-600">Authorised retail partner</p>
              <h2 id="brands-heading" className="mt-1 text-lg font-semibold text-ink-900">
                The brands we stand behind
              </h2>
            </div>
            <Link href="/search" className="text-xs font-semibold text-ink-500 hover:text-ink-900">
              Browse all brands →
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
            {brands.slice(0, 12).map((brand) => (
              <Link
                key={brand.slug}
                href={`/search?brand=${brand.slug}`}
                className="group flex flex-col items-start bg-white px-4 py-4 transition hover:bg-ink-950"
              >
                <span className="font-display text-lg font-semibold tracking-wide text-ink-800 transition group-hover:text-white">
                  {brand.name}
                </span>
                <span className="mt-0.5 text-[10px] uppercase tracking-wider text-ink-400 transition group-hover:text-white/50">
                  {brand.tagline}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-12 sm:py-16" aria-labelledby="trending-heading">
        <SectionHeading
          eyebrow="Most watched this week"
          title="Trending electronics"
          description="Ranked by rating and review volume across the catalogue."
          href="/search?sort=rating"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {trendingItems.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      <section className="wrap grid gap-4 pb-12 sm:pb-16 lg:grid-cols-2">
        <Link href="/c/laptops?sub=ultrabooks" className="group relative overflow-hidden rounded-3xl bg-ink-950">
          <div className="relative aspect-[16/10]">
            <Image src="/img/cat-laptop.jpg" alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover opacity-85 transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <p className="eyebrow text-gold-400">Work, without the weight</p>
              <h2 className="mt-2 max-w-sm font-display text-2xl font-semibold text-white sm:text-3xl">
                Ultrabooks that last the day
              </h2>
              <p className="mt-2 max-w-sm text-sm text-white/60">
                Silent M4 Airs, OLED convertibles and 18-hour batteries.
              </p>
              <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-ink-900">
                Shop laptops <ArrowUpRight className="size-3.5" />
              </span>
            </div>
          </div>
        </Link>
        <div className="grid gap-4">
          <Link href="/c/audio?sub=headphones" className="group relative overflow-hidden rounded-3xl bg-ink-950">
            <div className="relative aspect-[16/8]">
              <Image src="/img/cat-audio.jpg" alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover opacity-85 transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/50 to-transparent" />
              <div className="absolute inset-y-0 left-0 flex flex-col justify-center p-6">
                <p className="eyebrow text-gold-400">Quiet, please</p>
                <h2 className="mt-1 max-w-[220px] font-display text-xl font-semibold text-white">Noise cancelling, tuned</h2>
                <span className="mt-3 text-xs font-semibold text-white/70 group-hover:text-white">Shop audio →</span>
              </div>
            </div>
          </Link>
          <Link href="/c/gaming" className="group relative overflow-hidden rounded-3xl bg-ink-950">
            <div className="relative aspect-[16/8]">
              <Image src="/img/cat-gaming.jpg" alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover opacity-85 transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/50 to-transparent" />
              <div className="absolute inset-y-0 left-0 flex flex-col justify-center p-6">
                <p className="eyebrow text-gold-400">Current gen</p>
                <h2 className="mt-1 max-w-[220px] font-display text-xl font-semibold text-white">Consoles, controllers & 240Hz</h2>
                <span className="mt-3 text-xs font-semibold text-white/70 group-hover:text-white">Enter the gaming zone →</span>
              </div>
            </div>
          </Link>
        </div>
      </section>

      <section className="border-y border-line bg-mist/60 py-12 sm:py-16" aria-labelledby="bestsellers-heading">
        <div className="wrap">
          <SectionHeading
            eyebrow="Customer favourites"
            title="Best sellers"
            description="The models our customers keep coming back for, ranked by popularity."
            href="/search?sort=featured"
          />
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
            {bestsellersList.map((product) => (
              <div key={product.slug} className="w-[270px] shrink-0 snap-start sm:w-[300px]">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-12 sm:py-16" aria-labelledby="new-heading">
        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          <div>
            <p className="eyebrow text-gold-600">Fresh stock</p>
            <h2 id="new-heading" className="mt-2 font-display text-2xl font-semibold">
              New this month
            </h2>
            <p className="mt-2 text-sm leading-6 text-ink-400">
              Recently added products, newest first. Stock levels update from the inventory records on every order.
            </p>
            <Link
              href="/search?sort=newest"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-volt-600 hover:text-volt-700"
            >
              See all arrivals <ArrowUpRight className="size-4" />
            </Link>
            <div className="mt-6 rounded-2xl border border-gold-100 bg-gold-50/60 p-4">
              <Sparkles className="size-5 text-gold-600" />
              <p className="mt-2 text-sm font-semibold text-ink-900">Not sure what fits?</p>
              <p className="mt-1 text-xs leading-5 text-ink-500">
                Describe your budget and how you use it. The assistant compares real catalogue entries, not guesses.
              </p>
              <Link href="/assistant" className="mt-3 inline-flex text-xs font-semibold text-ink-900 underline decoration-gold-400 underline-offset-4">
                Try the shopping assistant
              </Link>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {freshArrivals.map((product) => (
              <ProductCard key={product.slug} product={product} view="list" />
            ))}
          </div>
        </div>
      </section>

      <RecentlyViewed />

      <section className="bg-ink-950 py-14 sm:py-20" aria-labelledby="testimonials-heading">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-gold-400">Trusted by 2.4 lakh customers</p>
              <h2 id="testimonials-heading" className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
                What shopping here feels like
              </h2>
            </div>
            <div className="flex items-center gap-3 rounded-full border border-white/15 px-4 py-2">
              <Star className="size-4 fill-gold-400 text-gold-400" />
              <span className="text-sm font-semibold text-white">4.6 average</span>
              <span className="text-xs text-white/40">from verified orders</span>
            </div>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {testimonials.slice(0, 3).map((review) => (
              <figure key={review.name} className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <Quote className="size-6 text-gold-500/60" />
                <blockquote className="mt-3 flex-1 text-sm leading-6 text-white/75">{review.quote}</blockquote>
                <figcaption className="mt-5 border-t border-white/10 pt-4">
                  <StarRating value={review.rating} size={3} className="[&_span]:text-white/50" />
                  <p className="mt-2 text-sm font-semibold text-white">{review.name}</p>
                  <p className="text-[11px] text-white/40">
                    {review.city} · {review.product}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-14">
        <div className="grid gap-8 rounded-3xl border border-line bg-gradient-to-br from-ink-950 via-ink-900 to-ink-800 p-6 sm:p-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow text-gold-400">Ashutosh Electronics insider</p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
              Price drops before they sell out
            </h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-white/55">
              Join for launch alerts, restock notices and members-only pricing. We send one email a week and never
              share your address.
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-white/50">
              <span className="flex items-center gap-1.5">
                <BadgeIndianRupee className="size-3.5 text-gold-400" /> Member-only pricing
              </span>
              <span className="flex items-center gap-1.5">
                <Star className="size-3.5 text-gold-400" /> Early access to launches
              </span>
            </div>
          </div>
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}
