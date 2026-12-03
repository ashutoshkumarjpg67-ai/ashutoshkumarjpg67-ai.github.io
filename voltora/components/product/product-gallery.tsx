"use client";

import Image from "next/image";
import { useState } from "react";
import { Expand, Heart, Share2, ZoomIn } from "lucide-react";
import { Badge, cn } from "@/components/ui";
import { useStore } from "@/components/providers";

export function ProductGallery({
  images,
  name,
  badges,
  slug,
}: {
  images: string[];
  name: string;
  badges?: string[];
  slug: string;
}) {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const { toggleWishlist, wishlist, toggleCompare, compare } = useStore();
  const wished = wishlist.includes(slug);
  const comparing = compare.includes(slug);

  return (
    <div>
      <div
        className="group relative aspect-square overflow-hidden rounded-2xl border border-line bg-mist"
        onMouseMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setOrigin(`${((event.clientX - rect.left) / rect.width) * 100}% ${((event.clientY - rect.top) / rect.height) * 100}%`);
        }}
        onMouseLeave={() => setZoomed(false)}
      >
        <Image
          src={images[active]}
          alt={`${name} — image ${active + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 560px"
          className={cn("object-cover transition duration-500", zoomed && "scale-[1.9]")}
          style={{ transformOrigin: origin }}
        />
        <div className="absolute left-4 top-4 flex flex-col gap-2">
          {badges?.map((badge) => (
            <Badge key={badge} tone={badge === "Bestseller" ? "gold" : "dark"}>
              {badge}
            </Badge>
          ))}
        </div>
        <div className="absolute right-4 top-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(slug)}
            aria-pressed={wished}
            aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
            className={cn(
              "flex size-10 items-center justify-center rounded-full border border-line bg-white/90 backdrop-blur transition hover:bg-white",
              wished ? "text-danger" : "text-ink-600"
            )}
          >
            <Heart className={cn("size-4", wished && "fill-current")} />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(slug)}
            aria-label={comparing ? "Remove from comparison" : "Add to comparison"}
            className={cn(
              "flex size-10 items-center justify-center rounded-full border border-line bg-white/90 text-ink-600 backdrop-blur transition hover:bg-white",
              comparing && "text-volt-600"
            )}
          >
            <Share2 className="size-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => setZoomed((value) => !value)}
          aria-label={zoomed ? "Zoom out" : "Zoom in"}
          className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full border border-line bg-white/90 px-3 py-2 text-[11px] font-semibold text-ink-700 backdrop-blur transition hover:bg-white"
        >
          {zoomed ? <Expand className="size-3.5" /> : <ZoomIn className="size-3.5" />}
          {zoomed ? "Reset" : "Hover to zoom"}
        </button>
      </div>

      {images.length > 1 && (
        <div className="mt-3 flex gap-2">
          {images.map((image, index) => (
            <button
              key={image + index}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`View image ${index + 1}`}
              aria-current={index === active}
              className={cn(
                "relative size-16 overflow-hidden rounded-lg border-2 bg-mist transition sm:size-20",
                index === active ? "border-ink-900" : "border-transparent hover:border-line"
              )}
            >
              <Image src={image} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
