import type {
  ApiErrorResponse,
  BundleQuote,
  CartSummary,
  Collection,
  HealthResponse,
  Order,
  OrderTrackingResult,
  Product,
  Profile,
  WishlistItem,
} from '../../shared/types.ts';
import { getSupabaseBrowser } from './supabase.ts';

export class ApiClientError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

async function getAccessToken(): Promise<string | null> {
  const supabase = getSupabaseBrowser();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

async function request<T>(path: string, options: RequestInit = {}, auth = false): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (auth) {
    const token = await getAccessToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const text = await res.text();
  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!res.ok) {
    const errBody = json as ApiErrorResponse | null;
    throw new ApiClientError(
      res.status,
      errBody?.error?.code || 'REQUEST_FAILED',
      errBody?.error?.message || `Request failed with status ${res.status}`
    );
  }

  return json as T;
}

export const api = {
  getHealth: () => request<HealthResponse>('/api/health'),

  getCollections: () => request<{ collections: Collection[] }>('/api/collections'),

  getProducts: (params: Record<string, string | number | undefined>) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '' && v !== 'all') {
        qs.set(k, String(v));
      }
    }
    const queryStr = qs.toString();
    return request<{
      products: Product[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>(`/api/products${queryStr ? `?${queryStr}` : ''}`);
  },

  getProductBySlug: (slug: string) =>
    request<{ product: Product; related: Product[] }>(`/api/products/${encodeURIComponent(slug)}`),

  getBundleQuote: (size_ids: string[]) =>
    request<{ quote: BundleQuote }>('/api/bundles/quote', {
      method: 'POST',
      body: JSON.stringify({ size_ids }),
    }),

  getProfile: () => request<{ profile: Profile }>('/api/profile', {}, true),

  updateProfile: (payload: {
    full_name: string;
    phone: string;
    saved_address: string;
    delivery_zone: 'inside_dhaka' | 'outside_dhaka';
  }) =>
    request<{ profile: Profile }>(
      '/api/profile',
      { method: 'PUT', body: JSON.stringify(payload) },
      true
    ),

  getCart: () => request<{ cart: CartSummary }>('/api/cart', {}, true),

  addToCart: (payload: { size_id: string; quantity: number }) =>
    request<{ cart: CartSummary }>(
      '/api/cart/items',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),

  addBundleToCart: (payload: { size_ids: string[]; gift_note?: string | null }) =>
    request<{ cart: CartSummary }>(
      '/api/cart/items',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),

  updateCartItem: (id: string, quantity: number) =>
    request<{ cart: CartSummary }>(
      `/api/cart/items/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify({ quantity }) },
      true
    ),

  removeCartItem: (id: string) =>
    request<{ cart: CartSummary }>(
      `/api/cart/items/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    ),

  clearCart: () => request<{ cart: CartSummary }>('/api/cart', { method: 'DELETE' }, true),

  getWishlist: () => request<{ items: WishlistItem[] }>('/api/wishlist', {}, true),

  addToWishlist: (product_id: string) =>
    request<{ ok: boolean; product_id: string }>(
      '/api/wishlist',
      { method: 'POST', body: JSON.stringify({ product_id }) },
      true
    ),

  removeFromWishlist: (productId: string) =>
    request<{ ok: boolean }>(
      `/api/wishlist/${encodeURIComponent(productId)}`,
      { method: 'DELETE' },
      true
    ),

  checkout: (payload: {
    customer_name: string;
    customer_phone: string;
    customer_address: string;
    delivery_zone: 'inside_dhaka' | 'outside_dhaka';
    payment_method: 'cod' | 'bkash' | 'nagad';
    payment_txn_id?: string | null;
    gift_note?: string | null;
  }) =>
    request<{ order: Order }>(
      '/api/checkout',
      { method: 'POST', body: JSON.stringify(payload) },
      true
    ),

  getOrders: () => request<{ orders: Order[] }>('/api/orders', {}, true),

  getOrderById: (id: string) =>
    request<{ order: Order }>(`/api/orders/${encodeURIComponent(id)}`, {}, true),

  trackOrder: (payload: { order_number: string; phone: string }) =>
    request<{ tracking: OrderTrackingResult }>('/api/orders/track', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  subscribeNewsletter: (contact: string) =>
    request<{ ok: boolean; message: string }>('/api/newsletter', {
      method: 'POST',
      body: JSON.stringify({ contact }),
    }),

  sendContactMessage: (payload: {
    name: string;
    phone_or_email: string;
    subject: string;
    message: string;
  }) =>
    request<{ ok: boolean; message: string }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
