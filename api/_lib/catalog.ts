import { BUNDLE_DISCOUNT_PERCENT, BUNDLE_SIZE } from '../../shared/constants.ts';
import { DEMO_COLLECTIONS, DEMO_PRODUCTS } from '../../shared/demoData.ts';
import type { BundleQuote, BundleQuoteItem, CartItem, CartSummary, Product } from '../../shared/types.ts';
import { getSupabaseAdmin } from './supabase.ts';

export async function fetchProductsFromDbOrDemo(): Promise<Product[]> {
  const admin = getSupabaseAdmin();
  if (!admin) {
    const demoCollectionMap = new Map(DEMO_COLLECTIONS.map((c) => [c.id, c]));
    return DEMO_PRODUCTS.map((p) => ({
      ...p,
      collection: demoCollectionMap.get(p.collection_id),
    }));
  }

  const { data: collections } = await admin
    .from('collections')
    .select('*')
    .order('sort_order', { ascending: true });

  const { data: products, error } = await admin
    .from('products')
    .select('*, product_sizes(*)')
    .eq('is_active', true)
    .order('popularity_rank', { ascending: true });

  if (error || !products) {
    throw new Error(error?.message || 'Failed to fetch products');
  }

  const collectionMap = new Map((collections || []).map((c) => [c.id, c]));

  return products.map((p) => ({
    ...p,
    collection: collectionMap.get(p.collection_id),
    sizes: (p.product_sizes || []).sort(
      (a: { weight_g: number }, b: { weight_g: number }) => a.weight_g - b.weight_g
    ),
  }));
}

export async function fetchCollectionsFromDbOrDemo() {
  const admin = getSupabaseAdmin();
  if (!admin) return DEMO_COLLECTIONS;

  const { data, error } = await admin
    .from('collections')
    .select('*')
    .order('sort_order', { ascending: true });

  if (error || !data) {
    throw new Error(error?.message || 'Failed to fetch collections');
  }
  return data;
}

export function filterAndSortProducts(
  allProducts: Product[],
  params: {
    q?: string;
    collection?: string;
    pairing?: string;
    minSpice?: number;
    maxSpice?: number;
    minTang?: number;
    maxTang?: number;
    minSweet?: number;
    maxSweet?: number;
    sort?: string;
  }
): Product[] {
  let list = [...allProducts];

  if (params.collection && params.collection !== 'all') {
    list = list.filter((p) => p.collection?.slug === params.collection || p.collection_id === params.collection);
  }

  if (params.pairing && params.pairing !== 'all') {
    const target = params.pairing.toLowerCase();
    list = list.filter((p) => p.meal_pairings.some((m) => m.toLowerCase() === target));
  }

  if (params.q) {
    const q = params.q.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.regional_origin.toLowerCase().includes(q) ||
        (p.subtitle_bn && p.subtitle_bn.includes(q)) ||
        p.meal_pairings.some((m) => m.toLowerCase().includes(q))
    );
  }

  if (params.minSpice !== undefined) list = list.filter((p) => p.spice_score >= params.minSpice!);
  if (params.maxSpice !== undefined) list = list.filter((p) => p.spice_score <= params.maxSpice!);
  if (params.minTang !== undefined) list = list.filter((p) => p.tangy_score >= params.minTang!);
  if (params.maxTang !== undefined) list = list.filter((p) => p.tangy_score <= params.maxTang!);
  if (params.minSweet !== undefined) list = list.filter((p) => p.sweet_score >= params.minSweet!);
  if (params.maxSweet !== undefined) list = list.filter((p) => p.sweet_score <= params.maxSweet!);

  const minPrice = (p: Product) => Math.min(...p.sizes.map((s) => s.price_bdt));

  switch (params.sort) {
    case 'price_asc':
      list.sort((a, b) => minPrice(a) - minPrice(b));
      break;
    case 'price_desc':
      list.sort((a, b) => minPrice(b) - minPrice(a));
      break;
    case 'spiciest':
      list.sort((a, b) => b.spice_score - a.spice_score || (a.popularity_rank ?? 99) - (b.popularity_rank ?? 99));
      break;
    case 'newest':
      list.sort((a, b) => b.batch_number.localeCompare(a.batch_number));
      break;
    default:
      list.sort((a, b) => (a.popularity_rank ?? 99) - (b.popularity_rank ?? 99));
      break;
  }

  return list;
}

export function computeBundleQuote(items: BundleQuoteItem[]): BundleQuote {
  const subtotal_bdt = items.reduce((sum, item) => sum + item.price_bdt, 0);
  const bundle_discount_bdt =
    items.length === BUNDLE_SIZE ? Math.round((subtotal_bdt * BUNDLE_DISCOUNT_PERCENT) / 100) : 0;
  return {
    items,
    subtotal_bdt,
    discount_percent: BUNDLE_DISCOUNT_PERCENT,
    bundle_discount_bdt,
    total_bdt: Math.max(0, subtotal_bdt - bundle_discount_bdt),
  };
}

export function computeCartSummary(items: CartItem[]): CartSummary {
  const subtotal_bdt = items.reduce((acc, item) => acc + item.size.price_bdt * item.quantity, 0);
  const item_count = items.reduce((acc, item) => acc + item.quantity, 0);

  const bundleGroups = new Map<string, { qty: number; sum: number }>();
  for (const item of items) {
    if (item.bundle_id) {
      const current = bundleGroups.get(item.bundle_id) || { qty: 0, sum: 0 };
      current.qty += item.quantity;
      current.sum += item.size.price_bdt * item.quantity;
      bundleGroups.set(item.bundle_id, current);
    }
  }

  let bundle_discount_bdt = 0;
  let bundle_count = 0;
  for (const group of bundleGroups.values()) {
    if (group.qty === BUNDLE_SIZE) {
      bundle_discount_bdt += Math.round((group.sum * BUNDLE_DISCOUNT_PERCENT) / 100);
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
