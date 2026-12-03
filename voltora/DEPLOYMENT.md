# Ashutosh Electronics — production deployment guide

This document is the concrete plan for taking the Ashutosh Electronics demo build to a live
storefront. Nothing here is implemented yet; the app currently runs with demo data
and an in-memory store.

## 1. Environment variables

Never commit `.env`. Create `.env.local` locally and the equivalent secrets in your
host (Vercel Project Settings → Environment Variables, or Sites → Secrets).

```bash
# Public
NEXT_PUBLIC_SITE_URL=https://your-domain.example

# Database (server only)
DATABASE_URL=postgres://user:password@host:5432/voltora

# Payments (server only) — start with test keys
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# Auth (server only)
AUTH_SECRET=
AUTH_ISSUER=https://your-tenant.example
ADMIN_EMAILS=ops@your-domain.example

# Uploads (server only) — S3 compatible
STORAGE_ENDPOINT=
STORAGE_BUCKET=
STORAGE_ACCESS_KEY_ID=
STORAGE_SECRET_ACCESS_KEY=

# Transactional email (server only)
EMAIL_API_KEY=
EMAIL_FROM="Ashutosh Electronics <care@your-domain.example>"

# Logistics / PIN serviceability (server only)
LOGISTICS_API_KEY=
```

`RAZORPAY_KEY_ID` and secret stay on the server. The browser must never receive
the secret or webhook secret. Publish only the public key with a server-created
order ID and amount.

## 2. Database schema (PostgreSQL)

The demo types in `lib/types.ts` map directly to these tables.

```sql
create table categories (
  slug text primary key,
  name text not null,
  parent_slug text references categories(slug),
  image_url text not null,
  sort_order int not null default 0
);

create table brands (
  slug text primary key,
  name text not null
);

create table products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  brand_slug text not null references brands(slug),
  category_slug text not null references categories(slug),
  subcategory_slug text references categories(slug),
  summary text not null,
  highlights text[] not null default '{}',
  specs jsonb not null default '{}',
  warranty text not null,
  return_window text not null,
  release_date date not null,
  status text not null default 'draft' check (status in ('draft','active','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  sku text unique not null,
  color_name text,
  color_hex text,
  storage_label text,
  ram_label text,
  price_paise bigint not null check (price_paise >= 0),
  mrp_paise bigint not null check (mrp_paise >= price_paise),
  active boolean not null default true
);

create table inventory (
  variant_id uuid not null references product_variants(id) on delete cascade,
  warehouse_code text not null,
  quantity int not null default 0 check (quantity >= 0),
  reorder_level int not null default 5,
  updated_at timestamptz not null default now(),
  primary key (variant_id, warehouse_code)
);

create table stock_movements (
  id bigserial primary key,
  variant_id uuid not null references product_variants(id),
  delta int not null,
  reason text not null,
  order_id uuid,
  actor_id uuid,
  created_at timestamptz not null default now()
);

create table customers (
  id uuid primary key default gen_random_uuid(),
  auth_subject text unique,
  full_name text not null,
  email citext unique not null,
  phone text,
  created_at timestamptz not null default now()
);

create table addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete cascade,
  label text not null,
  full_name text not null,
  phone text not null,
  line1 text not null,
  line2 text,
  city text not null,
  state text not null,
  pincode text not null,
  company_name text,
  gstin text,
  is_default boolean not null default false
);

create table orders (
  id text primary key,                         -- VLT-…
  customer_id uuid references customers(id),
  email citext not null,                       -- guest checkout supported
  status text not null,                        -- validated in application code
  payment_status text not null,
  payment_method text not null,
  payment_reference text,
  coupon_code text,
  subtotal_paise bigint not null,
  discount_paise bigint not null,
  shipping_paise bigint not null,
  cod_fee_paise bigint not null default 0,
  gst_paise bigint not null,
  total_paise bigint not null,
  shipping_address jsonb not null,
  tracking_id text,
  carrier text,
  created_at timestamptz not null default now()
);

create table order_items (
  order_id text not null references orders(id) on delete cascade,
  variant_id uuid not null references product_variants(id),
  name_snapshot text not null,
  unit_price_paise bigint not null,
  quantity int not null check (quantity > 0),
  primary key (order_id, variant_id)
);

create table order_events (
  id bigserial primary key,
  order_id text not null references orders(id) on delete cascade,
  status text not null,
  note text not null,
  actor_id uuid,
  created_at timestamptz not null default now()
);

create table coupons (
  code citext primary key,
  kind text not null check (kind in ('percent','flat')),
  value int not null,
  min_order_paise bigint not null,
  max_discount_paise bigint,
  starts_at timestamptz,
  ends_at timestamptz,
  usage_limit int,
  per_customer_limit int,
  active boolean not null default true
);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id),
  customer_id uuid not null references customers(id),
  rating int not null check (rating between 1 and 5),
  title text not null,
  body text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create index orders_created_at_idx on orders (created_at desc);
create index orders_email_idx on orders (email);
create index inventory_low_stock_idx on inventory (quantity) where quantity <= reorder_level;
```

### Replacing the in-memory store

`lib/store.ts` exposes `stockOf`, `createOrder`, `updateOrderStatus`,
`adjustInventory` and `orderStats`. Keep those signatures and replace their
bodies with SQL. The critical part is the transactional order creation:

```sql
begin;

select v.id, i.quantity, v.price_paise
from product_variants v
join inventory i on i.variant_id = v.id
where v.sku = any($1::text[])
for update;                                   -- lock rows

-- application checks stock and recomputes prices from the database

update inventory set quantity = quantity - $qty where variant_id = $id;
insert into orders (...) values (...);
insert into order_items (...) values (...);
insert into stock_movements (...) values (...);
insert into order_events (order_id, status, note) values ($id, 'Confirmed', 'Order placed');

commit;
```

Never trust price or stock from the request body. The server must always reload
the variant price and inventory inside the transaction.

## 3. Payments (Razorpay example)

1. `POST /api/checkout/intent` authenticates the customer (or marks a guest
   session), validates the cart server-side, creates a Razorpay order for the
   server-computed amount and returns the public `order_id` and key ID.
2. The browser opens Razorpay Checkout with that order ID. Card data never touches
   Ashutosh Electronics's servers.
3. `POST /api/payments/razorpay/webhook` verifies the signature with
   `RAZORPAY_WEBHOOK_SECRET` over the raw body, then marks the order paid
   idempotently (store the event ID to dedupe retries).
4. A reconciliation job compares captured payments with orders and flags
   mismatches.

The checkout UI already separates payment selection from order creation; only the
`placeOrder` handler needs to create the intent before calling `POST /api/orders`.

**Never** log full request bodies from the webhook if they can contain payment
identifiers; log only order IDs and event types.

## 4. Authentication and roles

- Adopt an OIDC-capable provider (Auth.js, Clerk, WorkOS or your own issuer).
- Sessions: `HttpOnly`, `Secure`, `SameSite=Lax` cookies; rotate on privilege
  change; short-lived access tokens with refresh rotation.
- Roles: `customer`, `support`, `fulfilment`, `marketing`, `admin`.
- Protect every admin route and `/api/admin/*`, `/api/inventory`, and order
  mutation endpoints with server-side authorization checks. The demo endpoints
  explicitly warn they are unprotected.
- Add CSRF protection for cookie-authenticated mutations and an Origin check.
- Add per-account rate limits to checkout, coupon validation, assistant and
  newsletter in addition to the current per-IP limiter (`lib/rate-limit.ts` is
  process-local; use Redis/Upstash in production).
- Add audit logging for stock adjustments, order transitions, refunds and admin
  role changes.

## 5. Notifications and background jobs

Notifications require a queue (e.g. a managed job runner) and providers:

- Transactional email for order confirmation, dispatch and delivery.
- SMS for delivery-day alerts.
- WhatsApp only through an authorised Business Solution Provider, with explicit
  opt-in captured in the account notification preferences.

Every send must check the customer's preferences and include an unsubscribe link.
Abandoned-cart and back-in-stock jobs should be batched and rate-limited, never
one job per request.

## 6. Logistics and installation

- Replace `pincodeIsServiceable` with the courier partner's PIN API, cached per
  PIN with a short TTL.
- Push confirmed orders to the logistics provider; store AWB/tracking IDs and
  receive status webhooks, mapping them onto the order status flow.
- Installation: create a service request with the brand partner for large
  appliances after delivery, and surface the appointment in the timeline.

## 7. SEO and content

- Keep `NEXT_PUBLIC_SITE_URL` set so canonical URLs, `sitemap.xml`, `robots.txt`
  and JSON-LD use the production domain.
- Replace demo reviews with moderated, verified-purchase reviews; keep the Q&A
  answers aligned to real specifications.
- Add Open Graph images sized 1200×630. Currently product images are 1184×880
  catalogue shots, which display correctly but are not ideal social cards.
- Add hreflang only if you launch localised storefronts.

## 8. Performance

- Keep catalogue pages server-rendered and cache product/category data with a
  revalidation window (60–300s) or a tag-based invalidation on catalogue edits.
- Serve images through a CDN; generate AVIF/WebP variants at upload time.
- Budget: LCP < 2.5s, CLS < 0.1, INP < 200ms on mid-range Android over 4G.
- Run Lighthouse in CI for the home, category and product templates and enforce
  budgets before deploy.

## 9. Observability, backups and operations

- Structured logs with request IDs; never log payment secrets, full card data or
  auth tokens.
- Error tracking (Sentry or equivalent) with release tagging.
- Uptime checks on `/`, `/c/smartphones`, `/p/<a product>` and `/api/search`.
- Database: point-in-time recovery, daily encrypted backups, quarterly restore
  drills.
- Health endpoint that checks database and queue connectivity.
- Document the on-call runbook: failed payments, stuck orders, oversell incident
  response (freeze inventory adjustments, reconcile against stock movements).

## 10. Deployment steps

1. Provision PostgreSQL and run the schema migration with a migration tool
   (Drizzle/Prisma/Kysely — choose one and commit migrations).
2. Set all environment variables in the host; keep secrets out of the repo and out
   of client bundles.
3. Configure the payment gateway in **test mode**, then run test transactions
   including a failed payment, a duplicate webhook and a refund.
4. Configure auth, create the first admin account, and verify `/admin` is blocked
   for signed-out users.
5. Seed the real catalogue (products, variants, inventory, images) — replace
   `lib/data/products/*` with database reads.
6. Deploy a preview on the production host and run the checklist below.
7. Point DNS at the preview after approval. Enable HSTS, a strict CSP and
   `X-Content-Type-Options: nosniff`. Set `Referrer-Policy: strict-origin-when-cross-origin`.

### Pre-launch checklist

- [ ] Build passes and the typecheck is clean.
- [ ] Home, category, product, search, cart, checkout render on mobile and desktop.
- [ ] Add to cart → checkout → test payment → order appears with a timeline.
- [ ] Oversell attempt is rejected by the server (race two orders for the last unit).
- [ ] Cancellation restocks inventory and writes a movement.
- [ ] Return → refund updates payment status and restocks.
- [ ] Coupon limits, minimum order and expiry are enforced server-side.
- [ ] Guest checkout and signed-in checkout both work; addresses isolate per user.
- [ ] `/admin`, `/api/admin/*` and `/api/inventory` reject unauthenticated users.
- [ ] Card details never appear in network requests to Ashutosh Electronics's own API.
- [ ] Webhook signatures verified; duplicate events are idempotent.
- [ ] `sitemap.xml` and `robots.txt` use the production domain and reference
      the correct URLs.
- [ ] Backups restore successfully into a staging database.
- [ ] Privacy policy, terms, shipping and returns pages match real operations.

Do not mark the launch complete until the payment, auth and stock-race checks have
actually been run against the deployed preview.
