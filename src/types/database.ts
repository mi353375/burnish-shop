export interface SiteSettings {
  id: number;
  shop_name: string;
  tagline: string;
  announcement_text: string;
  phone: string;
  whatsapp: string;
  address: string;
  inside_dhaka_charge: number;
  outside_dhaka_charge: number;
  bkash_number: string;
  nagad_number: string;
  facebook_pixel_id: string;
  tiktok_pixel_id: string;
  block_duplicate_orders: boolean;
  duplicate_block_hours: number;
  updated_at?: string;
}

export interface AdminIntegrations {
  id: number;
  primary_courier: "pathao" | "steadfast";
  pathao_client_id: string;
  pathao_client_secret: string;
  pathao_username: string;
  pathao_password: string;
  pathao_store_id: string;
  pathao_base_url: string;
  steadfast_api_key: string;
  steadfast_secret_key: string;
  steadfast_base_url: string;
  updated_at?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  compare_price: number | null;
  stock: number;
  short_description: string;
  description: string;
  images: string[];
  variants: string[];
  is_featured: boolean;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface LandingFeature {
  title: string;
  description: string;
}

export interface LandingPackage {
  label: string;
  qty: number;
  price: number;
  badge?: string;
  free_delivery?: boolean;
}

export interface LandingReview {
  name: string;
  location: string;
  rating: number;
  comment: string;
}

export interface LandingFaq {
  question: string;
  answer: string;
}

export type ThemeColor = "emerald" | "amber" | "rose" | "indigo" | "slate";

export interface LandingPage {
  id: string;
  title: string;
  slug: string;
  product_id: string | null;
  theme_color: ThemeColor;
  hero_badge: string;
  hero_headline: string;
  hero_subheadline: string;
  hero_image: string;
  video_url: string;
  offer_price: number;
  regular_price: number | null;
  cta_text: string;
  countdown_hours: number;
  features: LandingFeature[];
  gallery_images: string[];
  packages: LandingPackage[];
  reviews: LandingReview[];
  faqs: LandingFaq[];
  delivery_inside_dhaka: number;
  delivery_outside_dhaka: number;
  is_published: boolean;
  views_count: number;
  created_at?: string;
  updated_at?: string;
}

export interface OrderItem {
  product_id?: string;
  name: string;
  price: number;
  qty: number;
  image?: string;
  variant?: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface Order {
  id: string;
  order_number: string;
  source: "store" | "landing_page";
  landing_page_slug: string | null;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  customer_ip: string | null;
  delivery_area: "inside_dhaka" | "outside_dhaka";
  delivery_charge: number;
  subtotal: number;
  total: number;
  payment_method: "cod" | "bkash" | "nagad";
  payment_trx_id: string | null;
  payment_sender: string | null;
  items: OrderItem[];
  note: string | null;
  status: OrderStatus;
  courier_name: string | null;
  courier_consignment_id: string | null;
  courier_tracking_code: string | null;
  courier_status: string | null;
  created_at: string;
  updated_at?: string;
}

export interface IncompleteOrder {
  id: string;
  session_key: string;
  source: "store" | "landing_page";
  landing_page_slug: string | null;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  customer_ip: string | null;
  delivery_area: "inside_dhaka" | "outside_dhaka";
  subtotal: number;
  total: number;
  items: OrderItem[];
  note: string | null;
  status: "incomplete" | "contacted" | "converted";
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  product_id: string;
  slug: string;
  name: string;
  price: number;
  qty: number;
  image: string;
  variant?: string;
}
