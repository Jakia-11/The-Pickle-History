import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getOrCreateCartId, loadUserCartSummary } from '../_lib/cartDb.ts';
import { sendError, setApiCors } from '../_lib/http.ts';
import { getSupabaseAdmin, requireAuthUser } from '../_lib/supabase.ts';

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
    if (req.method === 'GET') {
      const { summary } = await loadUserCartSummary(admin, user.id);
      return res.status(200).json({ cart: summary });
    }

    if (req.method === 'DELETE') {
      const cartId = await getOrCreateCartId(admin, user.id);
      const { error } = await admin.from('cart_items').delete().eq('cart_id', cartId);
      if (error) throw new Error(error.message);
      const { summary } = await loadUserCartSummary(admin, user.id);
      return res.status(200).json({ cart: summary });
    }

    return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Method not allowed.');
  } catch (err) {
    console.error('Cart error:', err);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to access your jar cart.');
  }
}
