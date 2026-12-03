# ASHUTOSH ELECTRONICS — premium electronics storefront

Ashutosh Electronics is a Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 electronics
commerce platform: a curated 57-product catalogue, faceted browsing, product detail
with variants and specifications, cart and checkout, a server-validated order and
inventory system, an operations dashboard, and a catalogue-grounded shopping
assistant.

> **This is a demo build.** It is not a live retailer. Prices, stock, reviews and
> orders are demo data. No payment gateway, identity provider, logistics API or
> email provider is connected. See [Demo boundaries](#demo-boundaries) before you
> deploy anything publicly. The production checklist lives in
> [DEPLOYMENT.md](./DEPLOYMENT.md).

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Turbopack) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 4 with `@theme` design tokens |
| Icons | lucide-react |
| Data | Typed demo catalogue + in-memory transactional store (server) |
| Client state | React context with `localStorage` persistence (cart, wishlist, compare, recently viewed, profile, addresses, local order IDs) |
| SEO | Dynamic metadata, canonical URLs, JSON-LD (store, product, breadcrumbs), `sitemap.ts`, `robots.ts` |
| Imagery | Locally generated product photography in `public/img` |

## Running locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build + typecheck
npm start          # run the production build
npm run lint
```

Dependencies are installed from `package-lock.json`; no environment variables are
required to run the storefront.

## Architecture

```
app/                     routes and route handlers
  page.tsx               storefront home
  c/[slug]               category listing (searchParams filters)
  p/[slug]               product detail (live stock, reviews, Q&A, JSON-LD)
  search                 full catalogue search + filters
  cart                   cart (client, persisted locally)
  checkout               address → shipping/invoice → payment → review
  order/[id]             confirmation, tracking timeline, cancellation/return
  orders                 order history + order-ID lookup
  account                profile, addresses, wishlist, notifications, support
  wishlist | compare     saved and compared products
  assistant              chat UI
  admin                  operations dashboard (demo, unauthenticated)
  support                policy and contact centre
  sitemap.ts, robots.ts, not-found.tsx
  api/
    search               autocomplete suggestions
    products             product lookup by slug (recently viewed/wishlist)
    coupons              server-side coupon validation
    serviceability       PIN code serviceability + delivery windows
    orders               POST create (server re-prices + re-checks stock)
    orders/[id]          GET order, PATCH fulfilment status
    inventory            GET stock, PATCH adjustments
    admin/summary        dashboard aggregation
    assistant            grounded assistant replies
    newsletter, support  preference and support intake
components/              design system, commerce surfaces, providers
lib/
  types.ts               domain model
  catalog.ts             index, filtering, sorting, facets, search, merchandising
  pricing.ts             shared quote maths (client display + server authority)
  store.ts               in-memory inventory/orders/movements (server only)
  assistant.ts           deterministic catalogue assistant
  data/                  catalogue, categories, brands, coupons, reviews, Q&A
```

### Design system

Tokens live in `app/globals.css` under `@theme`:

- **Ink** (`#04060C` → `#24324E`) — deep navy/black surfaces and text.
- **Volt** (`#2C6BFF`) — electric blue for action and emphasis.
- **Gold** (`#C9A86A`) — premium accent, hairlines, editorial eyebrows.
- **Mist / Line** — quiet surfaces and dividers.
- **Success / danger** — semantic states only.

Typography uses Manrope for display and Inter for body text (both via
`next/font`), with tight display tracking and a gold rule motif in the header
logo. Every interactive element has a visible focus ring; motion respects
`prefers-reduced-motion`.

### Catalogue and filtering

57 typed products across 8 categories, 29 brands and 50+ subcategories. Filters
are URL-driven (`brand`, `min`, `max`, `storage`, `ram`, `rating`, `discount`,
`color`, `screen`, `instock`, `sub`), so listings are shareable and the back
button behaves. Facets are computed from the scoped product set. Three views are
supported: grid, list and quick-view modal.

### Commerce rules

- Cart lines are keyed by product + colour + storage.
- Quantity is capped per line (`min(stock, 10)`).
- Checkout re-validates serviceability, address, coupon and **stock on the
  server** inside `POST /api/orders`, re-prices from the catalogue (never from
  the client), then decrements inventory and writes a stock movement.
- Orders have a strict status flow (`Pending → Confirmed → Processing → Packed →
  Shipped → Out for delivery → Delivered`, plus `Cancelled`, `Returned`,
  `Refunded`) with server-validated transitions. Cancelling or returning
  restocks inventory.
- Totals: subtotal − coupon + shipping + COD fee, with the included 18% GST shown.
  Free delivery above ₹999, standard ₹99, express ₹249, COD ₹49.
- Coupons (`VOLT10`, `FIRST500`, `AUDIO1500`, `SAVE5`) are validated
  server-side on both cart and checkout.

### Shopping assistant

`lib/assistant.ts` parses budget ("under ₹20,000", "20k"), category, brand and
use-case intent, then scores the real catalogue. It composes explanations only
from stored prices, ratings and specifications and returns an honest "nothing
matches" when the combination is empty. It is deterministic and needs no API key
or external model. `POST /api/assistant` is the same engine, so a future LLM could
be placed behind it without changing the UI — but it would then need an API key and
abuse controls (rate limiting is already applied).

### SEO and performance

- Per-page metadata with templates, canonical URLs, Open Graph and Twitter cards.
- JSON-LD: `OnlineStore` in the root layout, `Product` and `BreadcrumbList` on
  product pages.
- `sitemap.xml` for home, search, support, assistant, categories and products.
- `robots.txt` disallows `/api`, admin, checkout, cart, account, orders, wishlist
  and compare.
- Local images are served by `next/image` with width/size hints; fonts are
  self-hosted through `next/font`; the catalogue is split into small modules so
  the client bundle only pulls in what a page needs.

## Demo boundaries — read before deploying

These are deliberate, documented limits — not hidden bugs:

1. **No authentication.** The account area is a browser-local profile, and the
   admin console is unauthenticated. Production needs an identity provider,
   server-side session cookies, RBAC and staff SSO before exposing `/admin`.
2. **Payments are simulated.** No gateway is connected and no card details are
   collected or stored. Choosing UPI/card/net banking/EMI/COD records a demo
   order; COD adds a handling fee. Integrating Razorpay requires server-side order
   creation, signature verification and webhook verification.
3. **Orders and inventory live in server memory** (`lib/store.ts`). They reset on
   restart and do not survive multiple server instances. The data shapes and
   transactional validation are real; the persistence is not. Swap the store for
   PostgreSQL transactions (see DEPLOYMENT.md) without touching the UI.
4. **Catalogue, prices, ratings, reviews and Q&A are demo records.** Product
   imagery is generated for this build, not manufacturer photography. Prices are
   INR demo values. Reviews and Q&A are clearly demo content.
5. **No email, SMS or WhatsApp is sent.** Newsletter, support, order alerts and
   notification preferences are captured/validated but not delivered. WhatsApp
   notifications additionally require an authorised Business provider and consent.
6. **No logistics or installation integration.** PIN serviceability and delivery
   windows use a deterministic demo model; the architecture is ready for a
   courier/PIN API and installation scheduling.
7. **No analytics or ad trackers.** The dashboard's "modelled conversion" figure
   is illustrative, labelled as such, and should be replaced with real events.

## Testing performed in this build

- `npm run build` passes (typecheck + prerender/SSG).
- `npm run lint` passes with no warnings.
- A 24-check functional script was run against the dev server: page rendering for
  home, product, category filters, search, admin, support, assistant, checkout,
  sitemap, robots and the custom 404; plus search suggestions, product lookup,
  coupon acceptance/rejection, serviceability, assistant budget constraints and
  honest no-match handling, order creation with coupon repricing and stock
  deduction, order fetch, cancellation restock, rejection of an invalid status
  transition and rejection of an oversold order.
- Not covered: real browser interaction (clicks, drawer/mega-menu behaviour,
  payment UI), because the checks were API/HTML-level only.

## Roadmap to production

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the concrete plan: PostgreSQL schema,
payment gateway integration, auth/RBAC, rate limiting, background jobs for
notifications, observability, backups and deployment steps.
