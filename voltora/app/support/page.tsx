import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, MessageSquare, PackageCheck, Phone, RotateCcw, ShieldCheck, Truck, Wallet } from "lucide-react";
import { Accordion, Badge, Breadcrumbs, SectionHeading } from "@/components/ui";
import { SupportForm } from "@/components/support/support-form";

export const metadata: Metadata = {
  title: "Help centre — delivery, returns, warranties and payments",
  description:
    "Ashutosh Electronics support: delivery timelines, 7-day replacement and return policy, brand warranties, payment options and contact details.",
  alternates: { canonical: "/support" },
};

const faqs = [
  {
    q: "How quickly will my order ship?",
    a: "Most orders ship the same day if placed before 4pm IST. Each product page shows its own delivery estimate. Metro PIN codes typically receive orders in 1–2 days; other serviceable PIN codes take 3–5 days. Large appliances are delivered and installed by appointment.",
  },
  {
    q: "What does the 7-day replacement window cover?",
    a: "Any manufacturing defect, dead-on-arrival issue or significantly not-as-described item. Raise it from the order page and a pickup is scheduled. The replacement ships once the original is received, and refunds go back to the original payment method.",
  },
  {
    q: "Is the warranty handled by Ashutosh Electronics or the brand?",
    a: "Warranty is provided by the manufacturer through their authorised service centres. The invoice stored in your account is your proof of purchase. Warranty length varies by product and is shown on every product page.",
  },
  {
    q: "Can I get a GST invoice?",
    a: "Yes. Enable the business invoice option at checkout and enter the registered business name and GSTIN. The invoice PDF carries those details. Business invoices do not change the price.",
  },
  {
    q: "Are no-cost EMI plans available?",
    a: "EMI availability depends on your card issuer and the product. The product page shows illustrative monthly amounts for 3, 6, 9, 12, 18 and 24 months. Final eligibility is confirmed by your bank at the payment step.",
  },
  {
    q: "How does cash on delivery work?",
    a: "COD is available on serviceable PIN codes for orders under the courier's limit. A ₹49 handling fee applies. Please keep exact change ready; the courier will not accept cards against a COD order.",
  },
  {
    q: "What is this demo build missing?",
    a: "This is a demonstration storefront. Payments are simulated, there is no production authentication, and orders and inventory live in memory on the server (they reset when it restarts). Customer data in the account area is stored only in your browser. A production deployment must connect a payment gateway, identity provider, database and logistics APIs.",
  },
];

export default function SupportPage() {
  return (
    <div className="pb-16">
      <div className="bg-ink-950 text-white">
        <div className="wrap py-10">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Help centre" }]} />
          <p className="eyebrow mt-6 text-gold-400">Here to help</p>
          <h1 className="mt-2 max-w-2xl font-display text-3xl font-semibold sm:text-4xl">
            Answers about delivery, returns and every order in between
          </h1>
          <div className="mt-6 flex flex-wrap gap-4 text-xs text-white/60">
            <span className="flex items-center gap-1.5"><Phone className="size-4 text-gold-400" /> 1800 000 000</span>
            <span className="flex items-center gap-1.5"><Mail className="size-4 text-gold-400" /> care@ashutoshelectronics.example</span>
            <span className="flex items-center gap-1.5"><Clock className="size-4 text-gold-400" /> 9am–9pm IST, all days</span>
            <span className="flex items-center gap-1.5"><MapPin className="size-4 text-gold-400" /> Bengaluru · Mumbai · Delhi NCR</span>
          </div>
        </div>
      </div>

      <div className="wrap -mt-1 py-10">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: PackageCheck, title: "Track an order", copy: "Live status and courier tracking", href: "/orders" },
            { icon: RotateCcw, title: "Returns & replacements", copy: "7-day window, doorstep pickup", href: "#returns" },
            { icon: ShieldCheck, title: "Warranty & service", copy: "Brand-authorised centres", href: "#warranty" },
            { icon: Wallet, title: "Payments & EMI", copy: "UPI, cards, net banking, COD", href: "#payments" },
          ].map((card) => (
            <Link key={card.title} href={card.href} className="group rounded-2xl border border-line bg-white p-5 transition hover:border-ink-900/20 hover:shadow-card">
              <card.icon className="size-5 text-volt-600" />
              <p className="mt-3 text-sm font-semibold text-ink-900">{card.title}</p>
              <p className="mt-0.5 text-[11px] text-ink-400">{card.copy}</p>
            </Link>
          ))}
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="space-y-10">
            <section id="returns">
              <SectionHeading eyebrow="After delivery" title="Returns & replacements" />
              <div className="space-y-3 text-sm leading-7 text-ink-600">
                <p>
                  Every product carries a <strong>7-day replacement window</strong> from the delivery date, covering
                  manufacturing defects, dead-on-arrival units and items that differ from the listing. Raise a request from
                  your order page — we schedule the pickup, and the replacement ships once the original is scanned in.
                </p>
                <p>
                  Prefer a refund? Refunds are processed to the original payment method after inspection, typically within
                  3–5 business days of the return reaching the warehouse. COD orders are refunded by bank transfer.
                </p>
                <p>
                  Items damaged in transit must be reported within 48 hours with photographs of the packaging. Large
                  appliances are inspected on delivery; refuse the unit if the packaging is visibly damaged.
                </p>
              </div>
            </section>

            <section id="shipping">
              <SectionHeading eyebrow="Getting it to you" title="Shipping & delivery" />
              <div className="space-y-3 text-sm leading-7 text-ink-600">
                <p>
                  Delivery estimates are shown on every product page and confirmed by PIN code before checkout. Free
                  standard delivery applies above ₹999; below that a flat ₹99 applies. Express delivery is ₹249 where the
                  courier supports next-day service.
                </p>
                <p>
                  Large appliances include scheduled delivery plus installation by the brand&apos;s service partner. You will
                  receive a call to confirm the slot. Keep the original packaging until installation is complete.
                </p>
                <p>
                  We currently deliver to serviceable PIN codes only. If your PIN code is not serviceable at checkout, the
                  order cannot be placed — the server re-checks serviceability before accepting it.
                </p>
              </div>
            </section>

            <section id="warranty">
              <SectionHeading eyebrow="Cover" title="Warranty & service" />
              <div className="space-y-3 text-sm leading-7 text-ink-600">
                <p>
                  Warranty is provided by the manufacturer and the length varies by product — it is shown on the product
                  page and on your invoice. Keep the invoice stored in your account; it is the proof of purchase service
                  centres ask for.
                </p>
                <p>
                  For service, contact the brand&apos;s authorised centre directly. If you cannot reach them, message us with
                  your order ID and we will escalate through our retail partner channel.
                </p>
              </div>
            </section>

            <section id="payments">
              <SectionHeading eyebrow="Paying" title="Payments & EMI" />
              <div className="space-y-3 text-sm leading-7 text-ink-600">
                <p>
                  We accept UPI, credit and debit cards, net banking and wallets. Cash on delivery is available on
                  serviceable PIN codes with a ₹49 handling fee.
                </p>
                <p>
                  No-cost EMI is available on select credit cards for 3, 6 and 9 months; standard EMI at 13% p.a. is
                  illustrated for 12, 18 and 24 months. The exact plan is confirmed by your bank at payment.
                </p>
                <Badge tone="danger">Demo build: payments are simulated. No card details are collected and no money is charged.</Badge>
              </div>
            </section>

            <section id="privacy">
              <SectionHeading eyebrow="Legal" title="Privacy summary" />
              <p className="text-sm leading-7 text-ink-600">
                In this demo build, cart, wishlist, recently viewed products, addresses and notification preferences are
                stored in your browser&apos;s local storage and are not sent to us. Orders placed in the demo are stored in the
                server&apos;s memory and are cleared when it restarts. No analytics or advertising trackers are loaded. A
                production deployment requires a written privacy policy, consent records and a data retention schedule before
                collecting customer data.
              </p>
            </section>

            <section id="terms">
              <SectionHeading eyebrow="Legal" title="Terms summary" />
              <p className="text-sm leading-7 text-ink-600">
                This is a demonstration storefront, not a live retailer. Product names, images, prices and specifications
                are demo records and may not reflect current retail availability. Orders placed here are simulated: no
                payment is taken and no goods are dispatched. Brand names and trademarks belong to their respective owners.
              </p>
            </section>

            <section id="faq">
              <SectionHeading eyebrow="Quick answers" title="Frequently asked" />
              <Accordion items={faqs.map((faq) => ({ title: faq.q, content: faq.a }))} />
            </section>
          </div>

          <div className="space-y-4 lg:sticky lg:top-32 lg:self-start">
            <SupportForm />
            <div className="rounded-2xl border border-line bg-mist p-5">
              <p className="flex items-center gap-1.5 text-sm font-semibold"><Truck className="size-4 text-volt-600" /> Order-related help</p>
              <p className="mt-1 text-xs leading-5 text-ink-500">
                Have your order ID ready (it starts with VLT-). You can find it in{" "}
                <Link href="/orders" className="font-semibold text-volt-600 underline">your orders</Link>.
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold"><MessageSquare className="size-4 text-volt-600" /> Prefer chat?</p>
              <p className="mt-1 text-xs leading-5 text-ink-500">
                Ask the <Link href="/assistant" className="font-semibold text-volt-600 underline">shopping assistant</Link> about
                specifications, comparisons and budgets.
              </p>
            </div>
            <div id="contact" className="rounded-2xl border border-line bg-white p-5">
              <p className="eyebrow text-gold-600">Contact</p>
              <ul className="mt-3 space-y-2 text-xs text-ink-600">
                <li className="flex items-center gap-2"><Phone className="size-3.5 text-ink-400" /> 1800 000 000 (toll-free)</li>
                <li className="flex items-center gap-2"><Mail className="size-3.5 text-ink-400" /> care@ashutoshelectronics.example</li>
                <li className="flex items-center gap-2"><Clock className="size-3.5 text-ink-400" /> 9am–9pm IST, all days</li>
                <li className="flex items-center gap-2"><MapPin className="size-3.5 text-ink-400" /> 4th floor, 12 Residency Road, Bengaluru 560025</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
