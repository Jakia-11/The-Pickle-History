import type { VercelRequest, VercelResponse } from '@vercel/node';
import { uuidSchema } from '../../shared/schemas.ts';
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

  const idOrNumber = typeof req.query.id === 'string' ? req.query.id.trim() : '';
  if (!idOrNumber) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Order ID is required.');
  }

  try {
    const isUuid = uuidSchema.safeParse(idOrNumber).success;
    let query = admin
      .from('orders')
      .select('*, items:order_items(*)')
      .eq('user_id', user.id);

    query = isUuid ? query.eq('id', idOrNumber) : query.eq('order_number', idOrNumber.toUpperCase());

    const { data, error } = await query.maybeSingle();
    if (error) throw new Error(error.message);

    if (!data) {
      return sendError(res, 404, 'NOT_FOUND', 'Order not found.');
    }

    return res.status(200).json({ order: data });
  } catch (err) {
    console.error('Order detail error:', err);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to load order.');
  }
}
