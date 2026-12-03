import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Check, HelpCircle, PackageCheck, RotateCcw, ShieldCheck, Sparkles, Star, Truck } from "lucide-react";
import { boughtTogether, getProduct, priceRange, relatedProducts } from "@/lib/catalog";
import { qaFor, ratingBreakdown, reviewsFor } from "@/lib/data/content";
import { formatDate, formatINR } from "@/lib/format";
import { stockOf } from "@/lib/store";
import { Accordion, Badge, Breadcrumbs, SectionHeading, StarRating } from "@/components/ui";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductPurchase } from "@/components/product/product-purchase";
import { ProductCard } from "@/components/product-card";

type Props = { params: Promise<{ slug: string }> };

// Stock is read from the live in-memory inventory on every request, so these
// pages are rendered on demand instead of being frozen at build time.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: `${product.name} — ${formatINR(priceRange(product).min)}`,
    description: `${product.summary} ${product.highlights[0]}. ${product.warranty}.`,
    alternates: { canonical: `/p/${product.slug}` },
    openGraph: {
      title: `${product.name} · Ashutosh Electronics`,
      description: product.summary,
      images: [{ url: product.image, width: 1184, height: 880, alt: product.name }],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const stock = stockOf(product.slug);
  const related = relatedProducts(product, 4);
  const bundle = boughtTogether(product, 2);
  const reviews = reviewsFor(product);
  const breakdown = ratingBreakdown(product);
  const qa = qaFor(product);
  const price = priceRange(product).min;

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: [`https://ashutoshelectronics.example${product.image}`],
    description: product.summary,
    brand: { "@type": "Brand", name: product.brand },
    sku: product.id.toUpperCase(),
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price,
      availability: stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `https://ashutoshelectronics.example/p/${product.slug}`,
      itemCondition: "https://schema.org/NewCondition",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://ashutoshelectronics.example/" },
      {
        "@type": "ListItem",
        position: 2,
        name: product.category,
        item: `https://ashutoshelectronics.example/c/${product.category}`,
      },
      { "@type": "ListItem", position: 3, name: product.name },
    ],
  };

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div className="border-b border-line bg-mist/40">
        <div className="wrap py-3">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: product.brand, href: `/search?brand=${product.brandSlug}` },
              {
                label: product.category,
                href: `/c/${product.category}`,
              },
              { label: product.name },
            ]}
          />
        </div>
      </div>

      <div className="wrap grid gap-8 py-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:py-10">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <ProductGallery
            images={product.gallery}
            name={product.name}
            badges={product.badges}
            slug={product.slug}
          />
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              { icon: ShieldCheck, label: product.warranty.split(",")[0] },
              { icon: RotateCcw, label: product.returnWindow },
              { icon: PackageCheck, label: "Genuine sealed stock" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="rounded-xl border border-line p-3 text-center">
                <Icon className="mx-auto size-4 text-volt-600" />
                <p className="mt-1.5 text-[10px] leading-4 text-ink-500">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <ProductPurchase product={product} stock={stock} />
      </div>

      <section className="wrap grid gap-4 pb-10 sm:grid-cols-3">
        {[
          { icon: Truck, title: "Delivery", copy: `${product.deliveryDays === 1 ? "Next-day" : `${product.deliveryDays}-day`} delivery · Free above ₹999 · Installation for large appliances` },
          { icon: RotateCcw, title: "Returns", copy: `${product.returnWindow} with doorstep pickup. Raise it from your order page in two clicks.` },
          { icon: ShieldCheck, title: "Warranty", copy: `${product.warranty}. Service through brand-authorised centres.` },
        ].map(({ icon: Icon, title, copy }) => (
          <div key={title} className="flex gap-3 rounded-2xl border border-line p-4">
            <Icon className="mt-0.5 size-5 shrink-0 text-volt-600" />
            <div>
              <p className="text-sm font-semibold text-ink-900">{title}</p>
              <p className="mt-1 text-xs leading-5 text-ink-400">{copy}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="wrap border-t border-line py-10">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink-900">Product highlights</h2>
            <ul className="mt-4 space-y-3">
              {product.highlights.map((highlight) => (
                <li key={highlight} className="flex gap-2.5 text-sm leading-6 text-ink-600">
                  <span className="mt-1 flex size-4 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                    <Check className="size-3" />
                  </span>
                  {highlight}
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-2xl bg-mist p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-900">
                <Sparkles className="size-3.5 text-gold-600" /> In the box
              </p>
              <p className="mt-1 text-xs leading-5 text-ink-500">
                Retail box with the device and manufacturer documentation. Charger and cable inclusion varies by brand;
                check the specification table above before ordering.
              </p>
              <p className="mt-2 text-[10px] text-ink-400">
                Listing reference: {product.id.toUpperCase()} · Launched {formatDate(product.releaseDate)}
              </p>
            </div>
          </div>

          <div>
            <h2 className="font-display text-xl font-semibold text-ink-900">Specifications</h2>
            <div className="mt-4 space-y-3">
              {product.specs.map((group) => (
                <div key={group.title} className="overflow-hidden rounded-2xl border border-line">
                  <p className="border-b border-line bg-mist/60 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-ink-600">
                    {group.title}
                  </p>
                  <dl className="divide-y divide-line">
                    {group.rows.map((row) => (
                      <div key={row.label} className="grid grid-cols-[130px_1fr] gap-3 px-4 py-2.5 text-[13px]">
                        <dt className="text-ink-400">{row.label}</dt>
                        <dd className="text-ink-800">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[10px] leading-4 text-ink-400">
              Specifications are stored with the product record and shown exactly as entered — no generated values.
            </p>
          </div>
        </div>
      </section>

      {bundle.length > 0 && (
        <section className="border-y border-line bg-mist/40 py-10">
          <div className="wrap">
            <SectionHeading
              eyebrow="Complete the setup"
              title="Frequently bought together"
              description="Customers who bought this product most often added these next."
            />
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-ink-900 bg-white p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-gold-600">This item</p>
                <div className="mt-2 flex gap-3">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-mist">
                    <Image src={product.image} alt="" fill sizes="64px" className="object-cover" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold leading-snug">{product.name}</p>
                    <p className="mt-1 text-sm font-semibold">{formatINR(price)}</p>
                  </div>
                </div>
              </div>
              {bundle.map((item) => (
                <ProductCard key={item.slug} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="reviews" className="wrap py-12">
        <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
          <div>
            <p className="eyebrow text-gold-600">Verified reviews</p>
            <h2 className="mt-2 font-display text-2xl font-semibold">Ratings & reviews</h2>
            <div className="mt-4 rounded-2xl border border-line p-5">
              <div className="flex items-end gap-3">
                <span className="font-display text-4xl font-semibold">{product.rating.toFixed(1)}</span>
                <div className="pb-1">
                  <StarRating value={product.rating} size={3.5} />
                  <p className="mt-1 text-[11px] text-ink-400">{product.reviewCount.toLocaleString("en-IN")} verified ratings</p>
                </div>
              </div>
              <div className="mt-4 space-y-1.5">
                {breakdown.map((row) => (
                  <div key={row.stars} className="flex items-center gap-2 text-[11px]">
                    <span className="flex w-7 items-center gap-0.5 text-ink-500">
                      {row.stars} <Star className="size-2.5 fill-gold-500 text-gold-500" />
                    </span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                      <span className="block h-full rounded-full bg-gold-500" style={{ width: `${row.pct}%` }} />
                    </span>
                    <span className="w-8 text-right text-ink-400">{row.count}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[10px] leading-4 text-ink-400">
                Review submission opens after delivery. Reviews are moderated before publishing.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {reviews.map((review) => (
              <article key={review.id} className="rounded-2xl border border-line p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-full bg-mist text-xs font-semibold text-ink-700">
                      {review.author.slice(0, 1)}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink-900">{review.author}</p>
                      <p className="text-[10px] text-ink-400">
                        {formatDate(review.date)} · {review.verified ? "Verified purchase" : "Review"}
                      </p>
                    </div>
                  </div>
                  <StarRating value={review.rating} size={3} />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-ink-900">{review.title}</h3>
                <p className="mt-1 text-sm leading-6 text-ink-500">{review.body}</p>
                <p className="mt-2 text-[10px] text-ink-400">{review.helpful} people found this helpful</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-mist/40 py-10">
        <div className="wrap grid gap-8 lg:grid-cols-[300px_1fr]">
          <div>
            <p className="eyebrow text-gold-600">Questions</p>
            <h2 className="mt-2 font-display text-2xl font-semibold">Customer Q&amp;A</h2>
            <p className="mt-2 text-sm leading-6 text-ink-400">
              Answers use this product&apos;s own warranty and return records. Ask support anything else.
            </p>
            <Link href="/support" className="mt-3 inline-flex text-xs font-semibold text-volt-600 hover:text-volt-700">
              Contact support →
            </Link>
          </div>
          <Accordion
            items={qa.map((item) => ({
              title: item.q,
              content: (
                <div>
                  <p>{item.a}</p>
                  <p className="mt-1.5 text-[10px] uppercase tracking-wider text-ink-400">Answered by {item.by}</p>
                </div>
              ),
            }))}
          />
        </div>
      </section>

      {related.length > 0 && (
        <section className="wrap py-12">
          <SectionHeading
            eyebrow="You may also like"
            title={`More in ${product.category}`}
            description="Similar price bracket, same department, independently rated."
            href={`/c/${product.category}`}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </section>
      )}

      <section className="border-t border-line py-8">
        <div className="wrap flex flex-wrap items-center gap-3 text-xs text-ink-400">
          <HelpCircle className="size-4" />
          <span>Need a hand choosing?</span>
          <Link href="/assistant" className="font-semibold text-volt-600 hover:text-volt-700">
            Ask the shopping assistant
          </Link>
          <Badge tone="neutral">Answers grounded in catalogue data</Badge>
        </div>
      </section>
    </div>
  );
}
