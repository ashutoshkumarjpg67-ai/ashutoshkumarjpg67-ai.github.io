import type { Brand } from "@/lib/types";

export const brands: Brand[] = [
  { slug: "apple", name: "Apple", tagline: "Designed to work together", categoryFocus: ["smartphones", "laptops", "audio", "accessories"] },
  { slug: "samsung", name: "Samsung", tagline: "Innovation across every screen", categoryFocus: ["smartphones", "tv", "appliances", "audio"] },
  { slug: "sony", name: "Sony", tagline: "Sound, sight and play", categoryFocus: ["audio", "tv", "gaming"] },
  { slug: "oneplus", name: "OnePlus", tagline: "Never settle", categoryFocus: ["smartphones", "audio"] },
  { slug: "xiaomi", name: "Xiaomi", tagline: "Innovation for everyone", categoryFocus: ["smartphones", "appliances", "tv"] },
  { slug: "lg", name: "LG", tagline: "Life's good", categoryFocus: ["tv", "appliances"] },
  { slug: "dell", name: "Dell", tagline: "Built for what's next", categoryFocus: ["laptops", "computers"] },
  { slug: "hp", name: "HP", tagline: "Work anywhere", categoryFocus: ["laptops", "computers"] },
  { slug: "lenovo", name: "Lenovo", tagline: "Smarter technology", categoryFocus: ["laptops", "computers"] },
  { slug: "asus", name: "ASUS", tagline: "In search of incredible", categoryFocus: ["laptops", "computers"] },
  { slug: "google", name: "Google", tagline: "Helpful by design", categoryFocus: ["smartphones"] },
  { slug: "nothing", name: "Nothing", tagline: "Beautifully transparent", categoryFocus: ["smartphones", "audio"] },
  { slug: "motorola", name: "Motorola", tagline: "Built for the everyday", categoryFocus: ["smartphones"] },
  { slug: "vivo", name: "Vivo", tagline: "Camera-first mobile", categoryFocus: ["smartphones"] },
  { slug: "oppo", name: "Oppo", tagline: "Inspiration ahead", categoryFocus: ["smartphones"] },
  { slug: "realme", name: "Realme", tagline: "Dare to leap", categoryFocus: ["smartphones", "audio"] },
  { slug: "redmi", name: "Redmi", tagline: "Value without compromise", categoryFocus: ["smartphones"] },
  { slug: "logitech", name: "Logitech", tagline: "Master your flow", categoryFocus: ["computers", "gaming"] },
  { slug: "anker", name: "Anker", tagline: "Power, refined", categoryFocus: ["accessories"] },
  { slug: "bose", name: "Bose", tagline: "Sound is felt", categoryFocus: ["audio"] },
  { slug: "jbl", name: "JBL", tagline: "Bring the party", categoryFocus: ["audio"] },
  { slug: "playstation", name: "PlayStation", tagline: "Play has no limits", categoryFocus: ["gaming"] },
  { slug: "xbox", name: "Xbox", tagline: "Power your dreams", categoryFocus: ["gaming"] },
  { slug: "bosch", name: "Bosch", tagline: "Invented for life", categoryFocus: ["appliances"] },
  { slug: "whirlpool", name: "Whirlpool", tagline: "Every day, better", categoryFocus: ["appliances"] },
  { slug: "kent", name: "Kent", tagline: "Pure water, pure life", categoryFocus: ["appliances"] },
  { slug: "bajaj", name: "Bajaj", tagline: "Comfort at home", categoryFocus: ["appliances"] },
  { slug: "noise", name: "Noise", tagline: "Make some noise", categoryFocus: ["accessories"] },
  { slug: "tcl", name: "TCL", tagline: "Big screen value", categoryFocus: ["tv"] },
];

export const brandBySlug = new Map(brands.map((b) => [b.slug, b]));

export const showcaseBrands = ["apple", "samsung", "sony", "oneplus", "lg", "dell", "google", "nothing"];
