import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BUNDLE_DISCOUNT_PERCENT, BUNDLE_SIZE, DELIVERY_ZONES, normalizeBdPhone } from '../../shared/constants.ts';
import { DEMO_PRODUCTS } from '../../shared/demoData.ts';
import type {
  CartItem,
  CartSummary,
  HealthResponse,
  Order,
  OrderItem,
  OrderTrackingResult,
  Product,
  Profile,
  WishlistItem,
} from '../../shared/types.ts';
import { api } from '../lib/api.ts';
import { isBrowserSupabaseConfigured } from '../lib/supabase.ts';
import { useAuth } from './AuthContext.tsx';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface StoreContextValue {
  isDemoMode: boolean;
  health: HealthResponse | undefined;
  cart: CartSummary;
  cartLoading: boolean;
  wishlistIds: Set<string>;
  wishlistItems: WishlistItem[];
  demoOrders: Order[];
  demoProfile: Profile;
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
  addToCart: (sizeId: string, quantity?: number) => Promise<void>;
  addBundleToCart: (sizeIds: string[], giftNote?: string | null) => Promise<void>;
  updateCartItemQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeCartItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  toggleWishlist: (product: Product) => Promise<void>;
  placeDemoOrder: (payload: {
    customer_name: string;
    customer_phone: string;
    customer_address: string;
    delivery_zone: 'inside_dhaka' | 'outside_dhaka';
    payment_method: 'cod' | 'bkash' | 'nagad';
    payment_txn_id?: string | null;
    gift_note?: string | null;
  }) => Promise<Order>;
  updateDemoProfile: (profile: Partial<Profile>) => void;
  trackDemoOrder: (orderNumber: string, phone: string) => OrderTrackingResult | null;
}

const EMPTY_CART: CartSummary = {
  items: [],
  subtotal_bdt: 0,
  bundle_discount_bdt: 0,
  total_bdt: 0,
  item_count: 0,
  bundle_count: 0,
};

function computeSummary(items: CartItem[]): CartSummary {
  const subtotal_bdt = items.reduce((sum, i) => sum + i.size.price_bdt * i.quantity, 0);
  const item_count = items.reduce((sum, i) => sum + i.quantity, 0);

  const groups = new Map<string, { qty: number; sum: number }>();
  for (const item of items) {
    if (item.bundle_id) {
      const g = groups.get(item.bundle_id) || { qty: 0, sum: 0 };
      g.qty += item.quantity;
      g.sum += item.size.price_bdt * item.quantity;
      groups.set(item.bundle_id, g);
    }
  }

  let bundle_discount_bdt = 0;
  let bundle_count = 0;
  for (const g of groups.values()) {
    if (g.qty === BUNDLE_SIZE) {
      bundle_discount_bdt += Math.round((g.sum * BUNDLE_DISCOUNT_PERCENT) / 100);
      bundle_count += 1;
    }
  }

  return {
    items,
    subtotal_bdt,
    bundle_discount_bdt,
    total_bdt: Math.max(0, subtotal_bdt - bundle_discount_bdt),
    item_count,
    bundle_count,
  };
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const { user, ensureAuthenticatedOrGuest, isLiveAuth } = useAuth();

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // In-memory state strictly for Demo Preview mode when Supabase isn't configured
  const [demoCartItems, setDemoCartItems] = useState<CartItem[]>([]);
  const [demoWishlist, setDemoWishlist] = useState<WishlistItem[]>([]);
  const [demoOrders, setDemoOrders] = useState<Order[]>([]);
  const [demoProfile, setDemoProfile] = useState<Profile>({
    id: 'demo-guest-user',
    full_name: null,
    phone: null,
    saved_address: null,
    delivery_zone: 'inside_dhaka',
    is_guest: true,
  });

  const { data: health } = useQuery({
    queryKey: ['health'],
    queryFn: api.getHealth,
    staleTime: 60_000,
    retry: 1,
  });

  const isDemoMode = useMemo(() => {
    if (!isBrowserSupabaseConfigured) return true;
    if (health && health.mode === 'demo') return true;
    return false;
  }, [health]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const { data: liveCartData, isLoading: liveCartLoading } = useQuery({
    queryKey: ['cart', user?.id],
    queryFn: async () => {
      const res = await api.getCart();
      return res.cart;
    },
    enabled: !isDemoMode && isLiveAuth && Boolean(user && !user.isDemoUser),
  });

  const { data: liveWishlistData } = useQuery({
    queryKey: ['wishlist', user?.id],
    queryFn: async () => {
      const res = await api.getWishlist();
      return res.items;
    },
    enabled: !isDemoMode && isLiveAuth && Boolean(user && !user.isDemoUser),
  });

  useEffect(() => {
    if (!user) {
      setDemoCartItems([]);
      setDemoWishlist([]);
    }
  }, [user]);

  const cart: CartSummary = useMemo(() => {
    if (isDemoMode) return computeSummary(demoCartItems);
    return liveCartData ?? EMPTY_CART;
  }, [isDemoMode, demoCartItems, liveCartData]);

  const wishlistItems: WishlistItem[] = useMemo(() => {
    if (isDemoMode) return demoWishlist;
    return liveWishlistData ?? [];
  }, [isDemoMode, demoWishlist, liveWishlistData]);

  const wishlistIds = useMemo(() => new Set(wishlistItems.map((i) => i.product_id)), [wishlistItems]);

  const addToCart = useCallback(
    async (sizeId: string, quantity = 1) => {
      if (isDemoMode) {
        let matchedProduct: Product | undefined;
        let matchedSize: Product['sizes'][number] | undefined;
        for (const p of DEMO_PRODUCTS) {
          const s = p.sizes.find((sz) => sz.id === sizeId);
          if (s) {
            matchedProduct = p;
            matchedSize = s;
            break;
          }
        }
        if (!matchedProduct || !matchedSize || matchedSize.stock_qty <= 0) {
          showToast('This jar size is currently out of stock.', 'error');
          return;
        }
        setDemoCartItems((prev) => {
          const idx = prev.findIndex((item) => item.size_id === sizeId && !item.bundle_id);
          if (idx >= 0) {
            const updated = [...prev];
            updated[idx] = {
              ...updated[idx],
              quantity: Math.min(10, updated[idx].quantity + quantity),
            };
            return updated;
          }
          return [
            ...prev,
            {
              id: `demo-ci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              cart_id: 'demo-cart',
              size_id: sizeId,
              quantity,
              bundle_id: null,
              product: {
                id: matchedProduct!.id,
                name: matchedProduct!.name,
                slug: matchedProduct!.slug,
                image_urls: matchedProduct!.image_urls,
                regional_origin: matchedProduct!.regional_origin,
                batch_number: matchedProduct!.batch_number,
              },
              size: matchedSize!,
            },
          ];
        });
        showToast(`Added ${matchedProduct.name} to your jar`);
        setIsCartDrawerOpen(true);
        return;
      }

      await ensureAuthenticatedOrGuest();
      const res = await api.addToCart({ size_id: sizeId, quantity });
      queryClient.setQueryData(['cart', user?.id], res.cart);
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      showToast('Added jar to your cart');
      setIsCartDrawerOpen(true);
    },
    [isDemoMode, ensureAuthenticatedOrGuest, queryClient, showToast, user?.id]
  );

  const addBundleToCart = useCallback(
    async (sizeIds: string[], giftNote?: string | null) => {
      if (isDemoMode) {
        const bundleId = `demo-bundle-${Date.now()}`;
        const counts = new Map<string, number>();
        for (const id of sizeIds) counts.set(id, (counts.get(id) || 0) + 1);

        const newItems: CartItem[] = [];
        for (const [sizeId, qty] of counts.entries()) {
          for (const p of DEMO_PRODUCTS) {
            const s = p.sizes.find((sz) => sz.id === sizeId);
            if (s) {
              newItems.push({
                id: `demo-bi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                cart_id: 'demo-cart',
                size_id: sizeId,
                quantity: qty,
                bundle_id: bundleId,
                gift_note: giftNote || null,
                product: {
                  id: p.id,
                  name: p.name,
                  slug: p.slug,
                  image_urls: p.image_urls,
                  regional_origin: p.regional_origin,
                  batch_number: p.batch_number,
                },
                size: s,
              });
              break;
            }
          }
        }
        setDemoCartItems((prev) => [...prev, ...newItems]);
        showToast('3-Jar Rooftop Bundle added with 15% savings!');
        setIsCartDrawerOpen(true);
        return;
      }

      await ensureAuthenticatedOrGuest();
      const res = await api.addBundleToCart({ size_ids: sizeIds, gift_note: giftNote });
      queryClient.setQueryData(['cart', user?.id], res.cart);
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      showToast('3-Jar Rooftop Bundle added with 15% savings!');
      setIsCartDrawerOpen(true);
    },
    [isDemoMode, ensureAuthenticatedOrGuest, queryClient, showToast, user?.id]
  );

  const updateCartItemQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      if (isDemoMode) {
        setDemoCartItems((prev) =>
          prev.map((item) => (item.id === itemId ? { ...item, quantity } : item))
        );
        return;
      }
      const res = await api.updateCartItem(itemId, quantity);
      queryClient.setQueryData(['cart', user?.id], res.cart);
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
    [isDemoMode, queryClient, user?.id]
  );

  const removeCartItem = useCallback(
    async (itemId: string) => {
      if (isDemoMode) {
        setDemoCartItems((prev) => {
          const target = prev.find((i) => i.id === itemId);
          if (target?.bundle_id) {
            return prev.filter((i) => i.bundle_id !== target.bundle_id);
          }
          return prev.filter((i) => i.id !== itemId);
        });
        showToast('Removed from cart', 'info');
        return;
      }
      const res = await api.removeCartItem(itemId);
      queryClient.setQueryData(['cart', user?.id], res.cart);
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      showToast('Removed from cart', 'info');
    },
    [isDemoMode, queryClient, showToast, user?.id]
  );

  const clearCart = useCallback(async () => {
    if (isDemoMode) {
      setDemoCartItems([]);
      return;
    }
    const res = await api.clearCart();
    queryClient.setQueryData(['cart', user?.id], res.cart);
    queryClient.invalidateQueries({ queryKey: ['cart'] });
  }, [isDemoMode, queryClient, user?.id]);

  const toggleWishlist = useCallback(
    async (product: Product) => {
      const exists = wishlistIds.has(product.id);
      if (isDemoMode) {
        setDemoWishlist((prev) => {
          if (exists) return prev.filter((w) => w.product_id !== product.id);
          return [
            {
              id: `demo-wl-${Date.now()}`,
              product_id: product.id,
              created_at: new Date().toISOString(),
              product,
            },
            ...prev,
          ];
        });
        showToast(exists ? 'Removed from wishlist' : `Saved ${product.name} to wishlist`, exists ? 'info' : 'success');
        return;
      }

      await ensureAuthenticatedOrGuest();
      if (exists) {
        await api.removeFromWishlist(product.id);
        showToast('Removed from wishlist', 'info');
      } else {
        await api.addToWishlist(product.id);
        showToast(`Saved ${product.name} to wishlist`);
      }
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
    [wishlistIds, isDemoMode, ensureAuthenticatedOrGuest, queryClient, showToast]
  );

  const placeDemoOrder = useCallback(
    async (payload: {
      customer_name: string;
      customer_phone: string;
      customer_address: string;
      delivery_zone: 'inside_dhaka' | 'outside_dhaka';
      payment_method: 'cod' | 'bkash' | 'nagad';
      payment_txn_id?: string | null;
      gift_note?: string | null;
    }): Promise<Order> => {
      if (!isDemoMode) {
        await ensureAuthenticatedOrGuest();
        const res = await api.checkout(payload);
        queryClient.invalidateQueries({ queryKey: ['cart'] });
        queryClient.invalidateQueries({ queryKey: ['orders'] });
        queryClient.invalidateQueries({ queryKey: ['profile'] });
        return res.order;
      }

      const summary = computeSummary(demoCartItems);
      const deliveryFee = DELIVERY_ZONES[payload.delivery_zone].feeBdt;
      const orderId = `demo-ord-${Date.now()}`;
      const orderNumber = `PS-2026-${String(101 + demoOrders.length).padStart(6, '0')}`;

      const items: OrderItem[] = summary.items.map((ci) => ({
        id: `demo-oi-${ci.id}`,
        order_id: orderId,
        size_id: ci.size_id,
        product_name_snapshot: ci.product.name,
        size_label: ci.size.label,
        unit_price_bdt: ci.size.price_bdt,
        quantity: ci.quantity,
        line_total_bdt: ci.size.price_bdt * ci.quantity,
        bundle_group: ci.bundle_id,
      }));

      const order: Order = {
        id: orderId,
        order_number: orderNumber,
        user_id: user?.id || 'demo-guest-user',
        status: 'placed',
        subtotal_bdt: summary.subtotal_bdt,
        bundle_discount_bdt: summary.bundle_discount_bdt,
        delivery_fee_bdt: deliveryFee,
        total_bdt: summary.total_bdt + deliveryFee,
        delivery_zone: payload.delivery_zone,
        payment_method: payload.payment_method,
        payment_txn_id: payload.payment_txn_id || null,
        customer_name: payload.customer_name,
        customer_phone: normalizeBdPhone(payload.customer_phone),
        customer_address: payload.customer_address,
        gift_note: payload.gift_note || null,
        created_at: new Date().toISOString(),
        items,
      };

      setDemoOrders((prev) => [order, ...prev]);
      setDemoProfile((prev) => ({
        ...prev,
        full_name: payload.customer_name,
        phone: normalizeBdPhone(payload.customer_phone),
        saved_address: payload.customer_address,
        delivery_zone: payload.delivery_zone,
      }));
      setDemoCartItems([]);
      return order;
    },
    [isDemoMode, ensureAuthenticatedOrGuest, queryClient, demoCartItems, demoOrders.length, user?.id]
  );

  const updateDemoProfile = useCallback((partial: Partial<Profile>) => {
    setDemoProfile((prev) => ({ ...prev, ...partial }));
  }, []);

  const trackDemoOrder = useCallback(
    (orderNumber: string, phone: string): OrderTrackingResult | null => {
      const normalizedTarget = orderNumber.trim().toUpperCase();
      const normalizedPhone = normalizeBdPhone(phone);
      const match = demoOrders.find(
        (o) => o.order_number.toUpperCase() === normalizedTarget && normalizeBdPhone(o.customer_phone) === normalizedPhone
      );
      if (!match) return null;
      return {
        order_number: match.order_number,
        status: match.status,
        delivery_zone: match.delivery_zone,
        total_bdt: match.total_bdt,
        item_count: match.items.reduce((s, i) => s + i.quantity, 0),
        created_at: match.created_at,
      };
    },
    [demoOrders]
  );

  return (
    <StoreContext.Provider
      value={{
        isDemoMode,
        health,
        cart,
        cartLoading: !isDemoMode && liveCartLoading,
        wishlistIds,
        wishlistItems,
        demoOrders,
        demoProfile,
        isCartDrawerOpen,
        openCartDrawer: () => setIsCartDrawerOpen(true),
        closeCartDrawer: () => setIsCartDrawerOpen(false),
        toasts,
        showToast,
        dismissToast,
        addToCart,
        addBundleToCart,
        updateCartItemQuantity,
        removeCartItem,
        clearCart,
        toggleWishlist,
        placeDemoOrder,
        updateDemoProfile,
        trackDemoOrder,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
