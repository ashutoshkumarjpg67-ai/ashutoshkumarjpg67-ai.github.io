import Link from "next/link";
import { ChevronRight, Star } from "lucide-react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { discountPercent, emiPerMonth, formatINR } from "@/lib/format";

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

/* ---------------------------------- Button --------------------------------- */

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2";

const buttonVariants = {
  primary: "bg-ink-900 text-white hover:bg-ink-800 shadow-[0_10px_24px_-14px_rgba(8,13,25,0.8)] active:scale-[0.985]",
  accent: "bg-volt-500 text-white hover:bg-volt-600 shadow-[0_10px_24px_-14px_rgba(44,107,255,0.9)] active:scale-[0.985]",
  gold: "bg-gold-500 text-ink-950 hover:bg-gold-400 active:scale-[0.985]",
  outline: "border border-ink-900/15 bg-white text-ink-900 hover:border-ink-900 hover:bg-mist",
  ghost: "text-ink-700 hover:bg-mist hover:text-ink-900",
  subtle: "bg-mist text-ink-900 hover:bg-line",
  danger: "bg-danger text-white hover:brightness-95",
} as const;

const buttonSizes = {
  sm: "h-9 px-4 text-[13px]",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-[15px]",
  icon: "size-10",
} as const;

export type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  variant?: keyof typeof buttonVariants;
  size?: keyof typeof buttonSizes;
};

export function Button({ variant = "primary", size = "md", className, ...props }: ButtonProps) {
  return <button className={cn(buttonBase, buttonVariants[variant], buttonSizes[size], className)} {...props} />;
}

export type ButtonLinkProps = ComponentPropsWithoutRef<typeof Link> & {
  variant?: keyof typeof buttonVariants;
  size?: keyof typeof buttonSizes;
};

export function ButtonLink({ variant = "primary", size = "md", className, ...props }: ButtonLinkProps) {
  return <Link className={cn(buttonBase, buttonVariants[variant], buttonSizes[size], className)} {...props} />;
}

/* ---------------------------------- Badge ---------------------------------- */

const badgeTones = {
  gold: "bg-gold-50 text-gold-600 border-gold-100",
  blue: "bg-volt-50 text-volt-700 border-volt-100",
  dark: "bg-ink-900 text-white border-ink-900",
  success: "bg-success-soft text-success border-success/20",
  danger: "bg-danger-soft text-danger border-danger/20",
  neutral: "bg-mist text-ink-600 border-line",
} as const;

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: keyof typeof badgeTones;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide",
        badgeTones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/* ---------------------------------- Rating --------------------------------- */

export function StarRating({
  value,
  count,
  size = 3.5,
  className,
}: {
  value: number;
  count?: number;
  size?: number;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span className="relative inline-flex" aria-hidden="true" style={{ fontSize: `${size * 4}px` }}>
        <span className="flex gap-0.5 text-line">
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} className="size-[1em]" strokeWidth={1.5} fill="currentColor" />
          ))}
        </span>
        <span className="absolute inset-0 flex gap-0.5 overflow-hidden text-gold-500" style={{ width: `${pct}%` }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} className="size-[1em] shrink-0" strokeWidth={1.5} fill="currentColor" />
          ))}
        </span>
      </span>
      <span className="sr-only">{value.toFixed(1)} out of 5 stars</span>
      <span className="text-xs font-semibold text-ink-900">{value.toFixed(1)}</span>
      {typeof count === "number" && (
        <span className="text-xs text-ink-400">({count.toLocaleString("en-IN")})</span>
      )}
    </span>
  );
}

/* ---------------------------------- Price ---------------------------------- */

export function PriceBlock({
  price,
  mrp,
  size = "md",
  showEmi = true,
  className,
}: {
  price: number;
  mrp: number;
  size?: "sm" | "md" | "lg";
  showEmi?: boolean;
  className?: string;
}) {
  const off = discountPercent(price, mrp);
  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span
          className={cn(
            "font-semibold tracking-tight text-ink-900",
            size === "lg" ? "text-3xl" : size === "sm" ? "text-[15px]" : "text-xl"
          )}
        >
          {formatINR(price)}
        </span>
        {off > 0 && (
          <>
            <span className="text-xs text-ink-400 line-through sm:text-sm">{formatINR(mrp)}</span>
            <span className="text-xs font-semibold text-success">{off}% off</span>
          </>
        )}
      </div>
      {showEmi && (
        <p className="text-[11px] text-ink-400">
          EMI from {formatINR(emiPerMonth(price))}/mo · No-cost options
        </p>
      )}
    </div>
  );
}

/* -------------------------------- Structure -------------------------------- */

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-ink-400">
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`} className="flex items-center gap-1">
          {i > 0 && <ChevronRight className="size-3 text-ink-300" aria-hidden="true" />}
          {item.href ? (
            <Link href={item.href} className="transition hover:text-ink-900">
              {item.label}
            </Link>
          ) : (
            <span aria-current="page" className="font-medium text-ink-700">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel = "View all",
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn("mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8", className)}>
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-2 text-gold-600">{eyebrow}</p>}
        <h2 className="text-2xl font-semibold text-ink-900 sm:text-[28px]">{title}</h2>
        {description && <p className="mt-1.5 text-sm leading-6 text-ink-400">{description}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="group inline-flex items-center gap-1 text-sm font-semibold text-ink-900 transition hover:text-volt-600"
        >
          {linkLabel}
          <ChevronRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-lg", className)} aria-hidden="true" />;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
      {icon && <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-mist text-ink-600">{icon}</div>}
      <h3 className="text-lg font-semibold text-ink-900">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm leading-6 text-ink-400">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Accordion({
  items,
  className,
}: {
  items: { title: string; content: ReactNode }[];
  className?: string;
}) {
  return (
    <div className={cn("divide-y divide-line rounded-2xl border border-line bg-white", className)}>
      {items.map((item, i) => (
        <details key={i} className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden" open={i === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink-900">
            {item.title}
            <ChevronRight className="size-4 shrink-0 text-ink-400 transition group-open:rotate-90" aria-hidden="true" />
          </summary>
          <div className="pt-3 text-sm leading-6 text-ink-600">{item.content}</div>
        </details>
      ))}
    </div>
  );
}

export function ToggleChip({
  active,
  children,
  href,
  className,
}: {
  active?: boolean;
  children: ReactNode;
  href: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-medium transition",
        active
          ? "border-ink-900 bg-ink-900 text-white"
          : "border-line bg-white text-ink-600 hover:border-ink-900/30 hover:text-ink-900",
        className
      )}
    >
      {children}
    </Link>
  );
}
