import type { DeliveryZoneId, OrderStatus, PaymentMethodId } from './constants.ts';

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  sort_order: number;
}

export interface ProductSize {
  id: string;
  product_id: string;
  label: string;
  weight_g: number;
  price_bdt: number;
  stock_qty: number;
  sku: string;
}

export interface ProductReview {
  id: string;
  product_id: string;
  reviewer_name: string;
  reviewer_city: string;
  rating: number;
  comment: string;
  verified_purchase: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  collection_id: string;
  collection?: Collection;
  name: string;
  slug: string;
  subtitle_bn?: string;
  description: string;
  story: string;
  ingredients: string[];
  spice_score: number;
  tangy_score: number;
  sweet_score: number;
  meal_pairings: string[];
  batch_number: string;
  batch_date: string;
  regional_origin: string;
  stock_status: 'in_stock' | 'low_stock' | 'out_of_stock';
  is_featured: boolean;
  is_active: boolean;
  image_urls: string[];
  sizes: ProductSize[];
  reviews?: ProductReview[];
  popularity_rank?: number;
}

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  saved_address: string | null;
  delivery_zone: DeliveryZoneId;
  is_guest: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CartItem {
  id: string;
  cart_id: string;
  size_id: string;
  quantity: number;
  bundle_id: string | null;
  gift_note?: string | null;
  product: {
    id: string;
    name: string;
    slug: string;
    image_urls: string[];
    regional_origin: string;
    batch_number: string;
  };
  size: {
    id: string;
    label: string;
    weight_g: number;
    price_bdt: number;
    stock_qty: number;
    sku: string;
  };
}

export interface CartSummary {
  items: CartItem[];
  subtotal_bdt: number;
  bundle_discount_bdt: number;
  total_bdt: number;
  item_count: number;
  bundle_count: number;
}

export interface BundleQuoteItem {
  size_id: string;
  product_id: string;
  product_name: string;
  product_slug: string;
  size_label: string;
  price_bdt: number;
  image_url: string;
  stock_qty: number;
}

export interface BundleQuote {
  items: BundleQuoteItem[];
  subtotal_bdt: number;
  discount_percent: number;
  bundle_discount_bdt: number;
  total_bdt: number;
}

export interface WishlistItem {
  id: string;
  product_id: string;
  created_at: string;
  product: Product;
}

export interface OrderItem {
  id: string;
  order_id: string;
  size_id: string;
  product_name_snapshot: string;
  size_label: string;
  unit_price_bdt: number;
  quantity: number;
  line_total_bdt: number;
  bundle_group: string | null;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  status: OrderStatus;
  subtotal_bdt: number;
  bundle_discount_bdt: number;
  delivery_fee_bdt: number;
  total_bdt: number;
  delivery_zone: DeliveryZoneId;
  payment_method: PaymentMethodId;
  payment_txn_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  gift_note: string | null;
  created_at: string;
  items: OrderItem[];
}

export interface OrderTrackingResult {
  order_number: string;
  status: OrderStatus;
  delivery_zone: DeliveryZoneId;
  total_bdt: number;
  item_count: number;
  created_at: string;
}

export interface HealthResponse {
  status: 'ok';
  mode: 'live' | 'demo';
  supabaseConfigured: boolean;
  supabaseReachable: boolean;
  googleOAuthEnabled: boolean;
  timestamp: string;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
  };
}
