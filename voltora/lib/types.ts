export type CategorySlug =
  | "smartphones"
  | "laptops"
  | "computers"
  | "tv"
  | "audio"
  | "appliances"
  | "gaming"
  | "accessories";

export type Subcategory = { slug: string; name: string };

export type Category = {
  slug: CategorySlug;
  name: string;
  tagline: string;
  blurb: string;
  image: string;
  subcategories: Subcategory[];
};

export type Brand = {
  slug: string;
  name: string;
  tagline: string;
  categoryFocus: CategorySlug[];
};

export type ProductColor = { name: string; hex: string; image?: string };

export type StorageOption = { label: string; price: number; mrp: number };

export type SpecGroup = { title: string; rows: { label: string; value: string }[] };

export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  brandSlug: string;
  category: CategorySlug;
  subcategory: string;
  summary: string;
  highlights: string[];
  price: number;
  mrp: number;
  rating: number;
  reviewCount: number;
  image: string;
  gallery: string[];
  colors: ProductColor[];
  variants?: StorageOption[];
  specs: SpecGroup[];
  stock: number;
  deliveryDays: number;
  warranty: string;
  returnWindow: string;
  releaseDate: string;
  tags: string[];
  popularity: number;
  badges?: string[];
  /** Demo catalogue record — never presented as live retailer data. */
  demo: true;
};

export type CartLine = {
  key: string;
  productId: string;
  slug: string;
  name: string;
  brand: string;
  image: string;
  color?: string;
  storage?: string;
  price: number;
  mrp: number;
  qty: number;
  maxQty: number;
};

export type Coupon = {
  code: string;
  title: string;
  description: string;
  type: "percent" | "flat";
  value: number;
  minOrder: number;
  maxDiscount?: number;
  active: boolean;
};

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Packed"
  | "Shipped"
  | "Out for delivery"
  | "Delivered"
  | "Cancelled"
  | "Returned"
  | "Refunded";

export type Address = {
  fullName: string;
  phone: string;
  email: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  type: "Home" | "Work" | "Other";
  companyName?: string;
  gstin?: string;
};

export type PaymentMethod = "upi" | "card" | "netbanking" | "wallet" | "emi" | "cod";

export type OrderItem = {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  image: string;
  color?: string;
  storage?: string;
  unitPrice: number;
  qty: number;
};

export type TimelineEvent = { status: OrderStatus; at: string; note: string };

export type Order = {
  id: string;
  createdAt: string;
  items: OrderItem[];
  address: Address;
  paymentMethod: PaymentMethod;
  paymentStatus: "Paid" | "Pending" | "Refunded";
  subtotal: number;
  discount: number;
  couponCode?: string;
  shipping: number;
  codFee?: number;
  gst: number;
  total: number;
  status: OrderStatus;
  timeline: TimelineEvent[];
  trackingId?: string;
  carrier?: string;
  customerName: string;
  demo: true;
};
