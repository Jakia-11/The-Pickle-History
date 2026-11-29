-- The Pickle Story — Supabase PostgreSQL Schema
-- Safe to run in Supabase SQL Editor. Idempotent where possible.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profiles (extends auth.users; auto-created via trigger)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  saved_address TEXT,
  delivery_zone TEXT NOT NULL DEFAULT 'inside_dhaka'
    CHECK (delivery_zone IN ('inside_dhaka', 'outside_dhaka')),
  is_guest BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Collections
CREATE TABLE IF NOT EXISTS public.collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Products
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id UUID NOT NULL REFERENCES public.collections(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  subtitle_bn TEXT,
  description TEXT NOT NULL,
  story TEXT NOT NULL,
  ingredients TEXT[] NOT NULL DEFAULT '{}',
  spice_score INTEGER NOT NULL CHECK (spice_score BETWEEN 1 AND 5),
  tangy_score INTEGER NOT NULL CHECK (tangy_score BETWEEN 1 AND 5),
  sweet_score INTEGER NOT NULL CHECK (sweet_score BETWEEN 1 AND 5),
  meal_pairings TEXT[] NOT NULL DEFAULT '{}',
  batch_number TEXT NOT NULL,
  batch_date TEXT NOT NULL,
  regional_origin TEXT NOT NULL,
  stock_status TEXT NOT NULL DEFAULT 'in_stock'
    CHECK (stock_status IN ('in_stock', 'low_stock', 'out_of_stock')),
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  image_urls TEXT[] NOT NULL DEFAULT '{}',
  popularity_rank INTEGER NOT NULL DEFAULT 100,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Product Sizes (SKUs)
CREATE TABLE IF NOT EXISTS public.product_sizes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  weight_g INTEGER NOT NULL CHECK (weight_g > 0),
  price_bdt INTEGER NOT NULL CHECK (price_bdt > 0),
  stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  sku TEXT NOT NULL UNIQUE
);

-- 5. Product Reviews
CREATE TABLE IF NOT EXISTS public.product_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  reviewer_name TEXT NOT NULL,
  reviewer_city TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  verified_purchase BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Carts & Cart Items
CREATE TABLE IF NOT EXISTS public.carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id UUID NOT NULL REFERENCES public.carts(id) ON DELETE CASCADE,
  size_id UUID NOT NULL REFERENCES public.product_sizes(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0 AND quantity <= 10),
  bundle_id UUID,
  gift_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_cart_items_unique_slot
  ON public.cart_items (cart_id, size_id, COALESCE(bundle_id, '00000000-0000-0000-0000-000000000000'::uuid));

-- 7. Wishlists & Wishlist Items
CREATE TABLE IF NOT EXISTS public.wishlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.wishlist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wishlist_id UUID NOT NULL REFERENCES public.wishlists(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (wishlist_id, product_id)
);

-- 8. Orders & Order Items
CREATE SEQUENCE IF NOT EXISTS public.order_number_seq START 101;

CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'placed'
    CHECK (status IN ('placed', 'packed', 'out_for_delivery', 'delivered', 'cancelled')),
  subtotal_bdt INTEGER NOT NULL CHECK (subtotal_bdt >= 0),
  bundle_discount_bdt INTEGER NOT NULL DEFAULT 0 CHECK (bundle_discount_bdt >= 0),
  delivery_fee_bdt INTEGER NOT NULL CHECK (delivery_fee_bdt >= 0),
  total_bdt INTEGER NOT NULL CHECK (total_bdt >= 0),
  delivery_zone TEXT NOT NULL CHECK (delivery_zone IN ('inside_dhaka', 'outside_dhaka')),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cod', 'bkash', 'nagad')),
  payment_txn_id TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_address TEXT NOT NULL,
  gift_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  size_id UUID NOT NULL REFERENCES public.product_sizes(id) ON DELETE RESTRICT,
  product_name_snapshot TEXT NOT NULL,
  size_label TEXT NOT NULL,
  unit_price_bdt INTEGER NOT NULL CHECK (unit_price_bdt > 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  line_total_bdt INTEGER NOT NULL CHECK (line_total_bdt > 0),
  bundle_group TEXT
);

-- 9. Newsletter Subscribers & Contact Messages
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone_or_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_products_collection ON public.products(collection_id);
CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_product_sizes_product ON public.product_sizes(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_number ON public.orders(order_number);

-- Trigger: auto-create profile row when new auth user registers (email, Google, or anonymous guest)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, is_guest)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'),
    COALESCE(NEW.is_anonymous, false)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger: keep updated_at fresh
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_updated_at ON public.profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS carts_updated_at ON public.carts;
CREATE TRIGGER carts_updated_at
  BEFORE UPDATE ON public.carts
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Atomic Checkout Function (server-side pricing, bundle discount, delivery fee, stock locking)
CREATE OR REPLACE FUNCTION public.create_order_atomic(
  p_user_id UUID,
  p_customer_name TEXT,
  p_customer_phone TEXT,
  p_customer_address TEXT,
  p_delivery_zone TEXT,
  p_payment_method TEXT,
  p_payment_txn_id TEXT,
  p_gift_note TEXT,
  p_items JSONB,
  p_clear_cart BOOLEAN DEFAULT true
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_delivery_fee INTEGER;
  v_subtotal INTEGER := 0;
  v_bundle_discount INTEGER := 0;
  v_total INTEGER := 0;
  v_order_id UUID;
  v_order_number TEXT;
  v_item JSONB;
  v_size RECORD;
  v_qty INTEGER;
  v_line_total INTEGER;
  v_bundle_group TEXT;
  v_bundle_rec RECORD;
BEGIN
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'CART_EMPTY: Your jar cart is empty.' USING ERRCODE = 'P0001';
  END IF;

  IF p_delivery_zone = 'inside_dhaka' THEN
    v_delivery_fee := 60;
  ELSIF p_delivery_zone = 'outside_dhaka' THEN
    v_delivery_fee := 120;
  ELSE
    RAISE EXCEPTION 'INVALID_ZONE: Invalid delivery zone.' USING ERRCODE = 'P0001';
  END IF;

  -- Lock sizes and validate stock & active status
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := (v_item->>'quantity')::INTEGER;
    IF v_qty IS NULL OR v_qty < 1 OR v_qty > 10 THEN
      RAISE EXCEPTION 'INVALID_QUANTITY: Quantity must be between 1 and 10.' USING ERRCODE = 'P0001';
    END IF;

    SELECT ps.id, ps.product_id, ps.label, ps.price_bdt, ps.stock_qty, p.name AS product_name, p.is_active
    INTO v_size
    FROM public.product_sizes ps
    JOIN public.products p ON p.id = ps.product_id
    WHERE ps.id = (v_item->>'size_id')::UUID
    FOR UPDATE OF ps;

    IF NOT FOUND OR NOT v_size.is_active THEN
      RAISE EXCEPTION 'PRODUCT_UNAVAILABLE: One of the selected pickle jars is no longer available.' USING ERRCODE = 'P0002';
    END IF;

    IF v_size.stock_qty < v_qty THEN
      RAISE EXCEPTION 'INSUFFICIENT_STOCK: "%" (%) only has % jar(s) left in stock.', v_size.product_name, v_size.label, v_size.stock_qty USING ERRCODE = 'P0003';
    END IF;

    v_subtotal := v_subtotal + (v_size.price_bdt * v_qty);
  END LOOP;

  -- Compute bundle discount (15% off for every complete 3-jar bundle_group)
  FOR v_bundle_rec IN
    SELECT
      elem->>'bundle_group' AS bgroup,
      SUM((elem->>'quantity')::INTEGER) AS bqty,
      SUM(ps.price_bdt * (elem->>'quantity')::INTEGER) AS bsum
    FROM jsonb_array_elements(p_items) AS elem
    JOIN public.product_sizes ps ON ps.id = (elem->>'size_id')::UUID
    WHERE elem->>'bundle_group' IS NOT NULL AND elem->>'bundle_group' <> ''
    GROUP BY elem->>'bundle_group'
  LOOP
    IF v_bundle_rec.bqty = 3 THEN
      v_bundle_discount := v_bundle_discount + ROUND(v_bundle_rec.bsum * 0.15)::INTEGER;
    END IF;
  END LOOP;

  v_total := GREATEST(0, v_subtotal - v_bundle_discount) + v_delivery_fee;
  v_order_number := 'PS-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.order_number_seq')::TEXT, 6, '0');

  INSERT INTO public.orders (
    order_number, user_id, status, subtotal_bdt, bundle_discount_bdt,
    delivery_fee_bdt, total_bdt, delivery_zone, payment_method,
    payment_txn_id, customer_name, customer_phone, customer_address, gift_note
  ) VALUES (
    v_order_number, p_user_id, 'placed', v_subtotal, v_bundle_discount,
    v_delivery_fee, v_total, p_delivery_zone, p_payment_method,
    p_payment_txn_id, p_customer_name, p_customer_phone, p_customer_address, p_gift_note
  )
  RETURNING id INTO v_order_id;

  -- Insert order items and decrement stock
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := (v_item->>'quantity')::INTEGER;
    v_bundle_group := NULLIF(v_item->>'bundle_group', '');

    SELECT ps.id, ps.product_id, ps.label, ps.price_bdt, ps.stock_qty, p.name AS product_name
    INTO v_size
    FROM public.product_sizes ps
    JOIN public.products p ON p.id = ps.product_id
    WHERE ps.id = (v_item->>'size_id')::UUID;

    v_line_total := v_size.price_bdt * v_qty;

    INSERT INTO public.order_items (
      order_id, size_id, product_name_snapshot, size_label,
      unit_price_bdt, quantity, line_total_bdt, bundle_group
    ) VALUES (
      v_order_id, v_size.id, v_size.product_name, v_size.label,
      v_size.price_bdt, v_qty, v_line_total, v_bundle_group
    );

    UPDATE public.product_sizes
    SET stock_qty = stock_qty - v_qty
    WHERE id = v_size.id;

    -- Refresh product stock_status based on remaining sizes
    UPDATE public.products p
    SET stock_status = CASE
      WHEN (SELECT COALESCE(SUM(stock_qty), 0) FROM public.product_sizes WHERE product_id = p.id) <= 0 THEN 'out_of_stock'
      WHEN (SELECT COALESCE(SUM(stock_qty), 0) FROM public.product_sizes WHERE product_id = p.id) <= 8 THEN 'low_stock'
      ELSE 'in_stock'
    END
    WHERE p.id = v_size.product_id;
  END LOOP;

  -- Clear user's cart if requested
  IF p_clear_cart THEN
    DELETE FROM public.cart_items ci
    USING public.carts c
    WHERE ci.cart_id = c.id AND c.user_id = p_user_id;
  END IF;

  RETURN (
    SELECT jsonb_build_object(
      'id', o.id,
      'order_number', o.order_number,
      'user_id', o.user_id,
      'status', o.status,
      'subtotal_bdt', o.subtotal_bdt,
      'bundle_discount_bdt', o.bundle_discount_bdt,
      'delivery_fee_bdt', o.delivery_fee_bdt,
      'total_bdt', o.total_bdt,
      'delivery_zone', o.delivery_zone,
      'payment_method', o.payment_method,
      'payment_txn_id', o.payment_txn_id,
      'customer_name', o.customer_name,
      'customer_phone', o.customer_phone,
      'customer_address', o.customer_address,
      'gift_note', o.gift_note,
      'created_at', o.created_at,
      'items', COALESCE((
        SELECT jsonb_agg(jsonb_build_object(
          'id', oi.id,
          'order_id', oi.order_id,
          'size_id', oi.size_id,
          'product_name_snapshot', oi.product_name_snapshot,
          'size_label', oi.size_label,
          'unit_price_bdt', oi.unit_price_bdt,
          'quantity', oi.quantity,
          'line_total_bdt', oi.line_total_bdt,
          'bundle_group', oi.bundle_group
        ))
        FROM public.order_items oi WHERE oi.order_id = o.id
      ), '[]'::jsonb)
    )
    FROM public.orders o WHERE o.id = v_order_id
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_order_atomic FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_order_atomic TO service_role;

-- ============================================================
-- ROW LEVEL SECURITY (RLS) ON EVERY TABLE
-- ============================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_sizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Catalogue: publicly readable, not client-writable
DROP POLICY IF EXISTS "Collections are publicly readable" ON public.collections;
CREATE POLICY "Collections are publicly readable" ON public.collections FOR SELECT USING (true);

DROP POLICY IF EXISTS "Active products are publicly readable" ON public.products;
CREATE POLICY "Active products are publicly readable" ON public.products FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Product sizes are publicly readable" ON public.product_sizes;
CREATE POLICY "Product sizes are publicly readable" ON public.product_sizes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Product reviews are publicly readable" ON public.product_reviews;
CREATE POLICY "Product reviews are publicly readable" ON public.product_reviews FOR SELECT USING (true);

-- Profiles: owning user only
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Carts & Cart Items: owning user only
DROP POLICY IF EXISTS "Users manage own cart" ON public.carts;
CREATE POLICY "Users manage own cart" ON public.carts FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own cart items" ON public.cart_items;
CREATE POLICY "Users manage own cart items" ON public.cart_items FOR ALL
  USING (EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.user_id = auth.uid()));

-- Wishlists & Wishlist Items: owning user only
DROP POLICY IF EXISTS "Users manage own wishlist" ON public.wishlists;
CREATE POLICY "Users manage own wishlist" ON public.wishlists FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own wishlist items" ON public.wishlist_items;
CREATE POLICY "Users manage own wishlist items" ON public.wishlist_items FOR ALL
  USING (EXISTS (SELECT 1 FROM public.wishlists w WHERE w.id = wishlist_id AND w.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.wishlists w WHERE w.id = wishlist_id AND w.user_id = auth.uid()));

-- Orders & Order Items: read-only for owning user; creation strictly via server RPC
DROP POLICY IF EXISTS "Users view own orders" ON public.orders;
CREATE POLICY "Users view own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users view own order items" ON public.order_items;
CREATE POLICY "Users view own order items" ON public.order_items FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid()));

-- Public insert-only for newsletter & contact
DROP POLICY IF EXISTS "Public can subscribe to seasonal alerts" ON public.newsletter_subscribers;
CREATE POLICY "Public can subscribe to seasonal alerts" ON public.newsletter_subscribers FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public can submit contact messages" ON public.contact_messages;
CREATE POLICY "Public can submit contact messages" ON public.contact_messages FOR INSERT WITH CHECK (true);
