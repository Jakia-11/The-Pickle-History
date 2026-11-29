import type { VercelRequest, VercelResponse } from '@vercel/node';
import { wishlistAddSchema } from '../../shared/schemas.ts';
import { parseBody, sendError, setApiCors } from '../_lib/http.ts';
import { getSupabaseAdmin, requireAuthUser } from '../_lib/supabase.ts';

async function getOrCreateWishlistId(admin: NonNullable<ReturnType<typeof getSupabaseAdmin>>, userId: string) {
  const { data: existing } = await admin
    .from('wishlists')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();

  if (existing?.id) return existing.id;

  const { data: created, error } = await admin
    .from('wishlists')
    .insert({ user_id: userId })
    .select('id')
    .single();
  if (error || !created) throw new Error(error?.message || 'Unable to create wishlist');
  return created.id;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (setApiCors(req, res)) return;

  const admin = getSupabaseAdmin();
  if (!admin) {
    return sendError(res, 503, 'SUPABASE_NOT_CONFIGURED', 'Database is not configured.');
  }

  const user = await requireAuthUser(req);
  if (!user) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Please sign in or continue as guest.');
  }

  try {
    const wishlistId = await getOrCreateWishlistId(admin, user.id);

    if (req.method === 'GET') {
      const { data, error } = await admin
        .from('wishlist_items')
        .select('id, product_id, created_at, products(*, product_sizes(*))')
        .eq('wishlist_id', wishlistId)
        .order('created_at', { ascending: false });

      if (error) throw new Error(error.message);

      const items = (data || []).map((row: Record<string, unknown>) => {
        const prod = row.products as Record<string, unknown>;
        return {
          id: String(row.id),
          product_id: String(row.product_id),
          created_at: String(row.created_at),
          product: {
            ...prod,
            sizes: ((prod.product_sizes as Array<{ weight_g: number }>) || []).sort(
              (a, b) => a.weight_g - b.weight_g
            ),
          },
        };
      });

      return res.status(200).json({ items });
    }

    if (req.method === 'POST') {
      const parsed = parseBody(wishlistAddSchema, req.body);
      if (!parsed.ok) {
        return sendError(res, 400, 'VALIDATION_ERROR', parsed.message);
      }

      const { data: prod } = await admin
        .from('products')
        .select('id')
        .eq('id', parsed.data.product_id)
        .maybeSingle();

      if (!prod) {
        return sendError(res, 404, 'NOT_FOUND', 'Pickle jar not found.');
      }

      const { error } = await admin
        .from('wishlist_items')
        .upsert(
          { wishlist_id: wishlistId, product_id: parsed.data.product_id },
          { onConflict: 'wishlist_id,product_id' }
        );
      if (error) throw new Error(error.message);

      return res.status(201).json({ ok: true, product_id: parsed.data.product_id });
    }

    return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Method not allowed.');
  } catch (err) {
    console.error('Wishlist error:', err);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to update wishlist.');
  }
}
