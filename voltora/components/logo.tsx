import Link from "next/link";
import { cn } from "@/components/ui";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link href="/" aria-label="Ashutosh Electronics home" className={cn("group flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="brand-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E4CD9B" />
            <stop offset="55%" stopColor="#C9A86A" />
            <stop offset="100%" stopColor="#A98748" />
          </linearGradient>
        </defs>
        <path d="M20 1.6 36.4 11v18L20 38.4 3.6 29V11Z" fill="#080D19" />
        <path d="M20 1.6 36.4 11v18L20 38.4 3.6 29V11Z" fill="none" stroke="url(#brand-gold)" strokeWidth="1.1" />
        <path d="M13 30 L20 10 L27 30 Z M17 23 L23 23 L20 16 Z" fill="url(#brand-gold)" fill-rule="evenodd" />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[22px] font-extrabold tracking-[0.14em] text-ink-900">ASHUTOSH ELECTRONICS</span>
          <span className="mt-1 text-[8px] font-semibold tracking-[0.3em] text-ink-400">PREMIUM TECHNOLOGY</span>
        </span>
      )}
    </Link>
  );
}
