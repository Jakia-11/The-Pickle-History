import type { VercelRequest, VercelResponse } from '@vercel/node';
import { uuidSchema } from '../../shared/schemas.ts';
import { sendError, setApiCors } from '../_lib/http.ts';
import { getSupabaseAdmin, requireAuthUser } from '../_lib/supabase.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (setApiCors(req, res)) return;
  if (req.method !== 'DELETE') {
    return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Only DELETE is supported.');
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return sendError(res, 503, 'SUPABASE_NOT_CONFIGURED', 'Database is not configured.');
  }

  const user = await requireAuthUser(req);
  if (!user) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Please sign in or continue as guest.');
  }

  const productId = typeof req.query.productId === 'string' ? req.query.productId : '';
  if (!uuidSchema.safeParse(productId).success) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Invalid product ID.');
  }

  try {
    const { data: wl } = await admin
      .from('wishlists')
      .select('id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (wl?.id) {
      const { error } = await admin
        .from('wishlist_items')
        .delete()
        .eq('wishlist_id', wl.id)
        .eq('product_id', productId);
      if (error) throw new Error(error.message);
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Wishlist delete error:', err);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to remove item from wishlist.');
  }
}
