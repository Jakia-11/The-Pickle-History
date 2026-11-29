import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sendError, setApiCors } from '../_lib/http.ts';
import { getSupabaseAdmin, requireAuthUser } from '../_lib/supabase.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (setApiCors(req, res)) return;
  if (req.method !== 'GET') {
    return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Only GET is supported.');
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return sendError(res, 503, 'SUPABASE_NOT_CONFIGURED', 'Database is not configured.');
  }

  const user = await requireAuthUser(req);
  if (!user) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Please sign in or continue as guest.');
  }

  try {
    const { data, error } = await admin
      .from('orders')
      .select('*, items:order_items(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return res.status(200).json({ orders: data || [] });
  } catch (err) {
    console.error('Orders list error:', err);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to load order history.');
  }
}
