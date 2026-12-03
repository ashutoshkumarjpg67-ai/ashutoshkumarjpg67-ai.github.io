import type { Category, CategorySlug } from "@/lib/types";

export const categories: Category[] = [
  {
    slug: "smartphones",
    name: "Smartphones",
    tagline: "Flagship power, everyday value",
    blurb:
      "Every mainstream flagship and value champion, with colour, storage and exchange options laid out clearly.",
    image: "/img/cat-phone.jpg",
    subcategories: [
      { slug: "apple-iphone", name: "Apple iPhone" },
      { slug: "samsung", name: "Samsung" },
      { slug: "oneplus", name: "OnePlus" },
      { slug: "xiaomi", name: "Xiaomi" },
      { slug: "redmi", name: "Redmi" },
      { slug: "realme", name: "Realme" },
      { slug: "vivo", name: "Vivo" },
      { slug: "oppo", name: "Oppo" },
      { slug: "motorola", name: "Motorola" },
      { slug: "nothing", name: "Nothing" },
      { slug: "google-pixel", name: "Google Pixel" },
    ],
  },
  {
    slug: "laptops",
    name: "Laptops",
    tagline: "Thin, light and seriously fast",
    blurb: "Creator ultrabooks, gaming powerhouses and everyday workhorses with real spec comparison.",
    image: "/img/cat-laptop.jpg",
    subcategories: [
      { slug: "ultrabooks", name: "Ultrabooks" },
      { slug: "gaming-laptops", name: "Gaming laptops" },
      { slug: "everyday-laptops", name: "Everyday laptops" },
      { slug: "creator-laptops", name: "Creator laptops" },
    ],
  },
  {
    slug: "computers",
    name: "Computers",
    tagline: "Build the perfect desk",
    blurb: "Desktop PCs, monitors, mechanical keyboards, precision mice and printers for work and play.",
    image: "/img/cat-monitor.jpg",
    subcategories: [
      { slug: "desktop-pcs", name: "Desktop PCs" },
      { slug: "monitors", name: "Monitors" },
      { slug: "keyboards", name: "Keyboards" },
      { slug: "mouse", name: "Mouse" },
      { slug: "printers", name: "Printers" },
    ],
  },
  {
    slug: "tv",
    name: "Televisions",
    tagline: "Cinema, calibrated",
    blurb: "OLED contrast, Mini LED brightness and 4K value picks with installation included.",
    image: "/img/cat-tv.jpg",
    subcategories: [
      { slug: "oled-tvs", name: "OLED TVs" },
      { slug: "smart-tvs", name: "Smart TVs" },
      { slug: "led-tvs", name: "LED TVs" },
    ],
  },
  {
    slug: "audio",
    name: "Audio",
    tagline: "Hear every detail",
    blurb: "Noise-cancelling headphones, earbuds, speakers and soundbars tuned for every room.",
    image: "/img/cat-audio.jpg",
    subcategories: [
      { slug: "headphones", name: "Headphones" },
      { slug: "earbuds", name: "Earbuds" },
      { slug: "speakers", name: "Bluetooth speakers" },
      { slug: "soundbars", name: "Soundbars" },
    ],
  },
  {
    slug: "gaming",
    name: "Gaming",
    tagline: "Play without compromise",
    blurb: "Current-gen consoles, controllers and high-refresh displays for competitive play.",
    image: "/img/cat-gaming.jpg",
    subcategories: [
      { slug: "consoles", name: "Consoles" },
      { slug: "controllers", name: "Controllers" },
      { slug: "gaming-monitors", name: "Gaming monitors" },
      { slug: "gaming-accessories", name: "Accessories" },
    ],
  },
  {
    slug: "appliances",
    name: "Appliances",
    tagline: "The quiet helpers at home",
    blurb: "Refrigerators, washing machines, air conditioners and kitchen essentials with installation.",
    image: "/img/cat-fridge.jpg",
    subcategories: [
      { slug: "refrigerators", name: "Refrigerators" },
      { slug: "washing-machines", name: "Washing machines" },
      { slug: "air-conditioners", name: "Air conditioners" },
      { slug: "air-coolers", name: "Air coolers" },
      { slug: "kitchen", name: "Kitchen appliances" },
    ],
  },
  {
    slug: "accessories",
    name: "Accessories",
    tagline: "The details that matter",
    blurb: "Chargers, power banks, cases, protection and smartwatches — the essentials that finish the setup.",
    image: "/img/cat-accessories.jpg",
    subcategories: [
      { slug: "chargers", name: "Chargers" },
      { slug: "power-banks", name: "Power banks" },
      { slug: "covers", name: "Mobile covers" },
      { slug: "screen-protectors", name: "Screen protectors" },
      { slug: "cables", name: "Cables" },
      { slug: "smartwatches", name: "Smartwatches" },
    ],
  },
];

export const categoryBySlug = new Map<string, Category>(categories.map((c) => [c.slug, c]));

export function getCategory(slug: string): Category | undefined {
  return categoryBySlug.get(slug);
}

export const categoryName = (slug: CategorySlug) => categoryBySlug.get(slug)?.name ?? slug;
