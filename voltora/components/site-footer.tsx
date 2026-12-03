import Link from "next/link";
import { AtSign, Globe, Mail, MapPin, MessageCircle, Phone, Rss } from "lucide-react";
import { categories } from "@/lib/data/categories";
import { Logo } from "@/components/logo";
import { NewsletterForm } from "@/components/newsletter-form";

const helpLinks = [
  { label: "Track your order", href: "/orders" },
  { label: "Returns & replacements", href: "/support#returns" },
  { label: "Shipping & delivery", href: "/support#shipping" },
  { label: "Warranty & service", href: "/support#warranty" },
  { label: "EMI & payments", href: "/support#payments" },
  { label: "Contact support", href: "/support#contact" },
];

const accountLinks = [
  { label: "My account", href: "/account" },
  { label: "Orders", href: "/orders" },
  { label: "Wishlist", href: "/wishlist" },
  { label: "Compare products", href: "/compare" },
  { label: "Shopping assistant", href: "/assistant" },
  { label: "Admin console (demo)", href: "/admin" },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-ink-950 text-white">
      <div className="border-b border-white/10">
        <div className="wrap grid gap-8 py-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow text-gold-400">The Ashutosh Electronics list</p>
            <h2 className="mt-2 max-w-md font-display text-2xl font-semibold leading-tight sm:text-3xl">
              Launch alerts, price drops and the occasional quiet bargain.
            </h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-white/50">
              One considered email a week. No noise, no daily blasts.
            </p>
          </div>
          <NewsletterForm compact />
        </div>
      </div>

      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo className="[&_span]:text-white [&_span:last-child]:text-white/60" />
          <p className="mt-4 max-w-xs text-sm leading-6 text-white/50">
            Premium electronics, chosen carefully. Flagship smartphones, considered laptops and the accessories that
            actually fit — with clear specifications and honest pricing.
          </p>
          <div className="mt-5 space-y-2 text-sm text-white/60">
            <p className="flex items-center gap-2">
              <Phone className="size-4 text-gold-400" /> 1800 000 000 · 9am–9pm IST
            </p>
            <p className="flex items-center gap-2">
              <Mail className="size-4 text-gold-400" /> care@ashutoshelectronics.example
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="size-4 text-gold-400" /> Bengaluru · Mumbai · Delhi NCR
            </p>
          </div>
          <div className="mt-5 flex gap-2">
            {[Globe, MessageCircle, AtSign, Rss].map((Icon, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="flex size-9 items-center justify-center rounded-full border border-white/15 text-white/60"
              >
                <Icon className="size-4" />
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/40">Shop</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.slice(0, 6).map((category) => (
              <li key={category.slug}>
                <Link href={`/c/${category.slug}`} className="text-white/70 transition hover:text-white">
                  {category.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/search" className="text-white/70 transition hover:text-white">
                All products
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/40">Help</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {helpLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-white/70 transition hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/40">Your account</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {accountLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-white/70 transition hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="wrap flex flex-col gap-4 py-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Ashutosh Electronics Retail Pvt. Ltd. Demo storefront — not a live retailer.</p>
          <div className="flex flex-wrap items-center gap-2">
            {["UPI", "Visa", "Mastercard", "RuPay", "EMI", "COD"].map((method) => (
              <span key={method} className="rounded border border-white/15 px-2 py-1 text-[10px] font-semibold tracking-wide">
                {method}
              </span>
            ))}
          </div>
          <div className="flex gap-4">
            <Link href="/support#privacy" className="transition hover:text-white">
              Privacy
            </Link>
            <Link href="/support#terms" className="transition hover:text-white">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
