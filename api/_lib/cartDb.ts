import type { SupabaseClient } from '@supabase/supabase-js';
import type { CartItem, CartSummary } from '../../shared/types.ts';
import { computeCartSummary } from './catalog.ts';

export async function getOrCreateCartId(admin: SupabaseClient, userId: string): Promise<string> {
  const { data: existing } = await admin
    .from('carts')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();

  if (existing?.id) return existing.id;

  const { data: created, error } = await admin
    .from('carts')
    .insert({ user_id: userId })
    .select('id')
    .single();

  if (error || !created) {
    throw new Error(error?.message || 'Unable to create cart');
  }
  return created.id;
}

export async function loadUserCartSummary(admin: SupabaseClient, userId: string): Promise<{ cartId: string; summary: CartSummary }> {
  const cartId = await getOrCreateCartId(admin, userId);

  const { data: rows, error } = await admin
    .from('cart_items')
    .select(`
      id,
      cart_id,
      size_id,
      quantity,
      bundle_id,
      gift_note,
      product_sizes!inner (
        id,
        label,
        weight_g,
        price_bdt,
        stock_qty,
        sku,
        products!inner (
          id,
          name,
          slug,
          image_urls,
          regional_origin,
          batch_number
        )
      )
    `)
    .eq('cart_id', cartId)
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const items: CartItem[] = (rows || []).map((row: Record<string, unknown>) => {
    const size = row.product_sizes as Record<string, unknown>;
    const product = size.products as Record<string, unknown>;
    return {
      id: String(row.id),
      cart_id: String(row.cart_id),
      size_id: String(row.size_id),
      quantity: Number(row.quantity),
      bundle_id: (row.bundle_id as string | null) ?? null,
      gift_note: (row.gift_note as string | null) ?? null,
      product: {
        id: String(product.id),
        name: String(product.name),
        slug: String(product.slug),
        image_urls: (product.image_urls as string[]) || [],
        regional_origin: String(product.regional_origin),
        batch_number: String(product.batch_number),
      },
      size: {
        id: String(size.id),
        label: String(size.label),
        weight_g: Number(size.weight_g),
        price_bdt: Number(size.price_bdt),
        stock_qty: Number(size.stock_qty),
        sku: String(size.sku),
      },
    };
  });

  return { cartId, summary: computeCartSummary(items) };
}
