import type { VercelRequest, VercelResponse } from '@vercel/node';
import { normalizeBdPhone } from '../../shared/constants.ts';
import { orderTrackSchema } from '../../shared/schemas.ts';
import { checkRateLimit, parseBody, sendError, setApiCors } from '../_lib/http.ts';
import { getSupabaseAdmin } from '../_lib/supabase.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (setApiCors(req, res)) return;
  if (req.method !== 'POST') {
    return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Only POST is supported.');
  }

  if (!checkRateLimit(req, 'order_track', 12, 60_000)) {
    return sendError(res, 429, 'RATE_LIMITED', 'Too many tracking requests. Please wait a minute.');
  }

  const parsed = parseBody(orderTrackSchema, req.body);
  if (!parsed.ok) {
    return sendError(res, 400, 'VALIDATION_ERROR', parsed.message);
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return sendError(res, 503, 'SUPABASE_NOT_CONFIGURED', 'Database is not configured.');
  }

  try {
    const cleanOrderNum = parsed.data.order_number.toUpperCase();
    const cleanPhone = normalizeBdPhone(parsed.data.phone);

    const { data: order, error } = await admin
      .from('orders')
      .select('id, order_number, status, delivery_zone, total_bdt, customer_phone, created_at, order_items(quantity)')
      .ilike('order_number', cleanOrderNum)
      .maybeSingle();

    if (error) throw new Error(error.message);

    if (!order || normalizeBdPhone(order.customer_phone) !== cleanPhone) {
      return sendError(
        res,
        404,
        'NOT_FOUND',
        'No matching order found for that Order ID and phone number.'
      );
    }

    const items = (order.order_items as Array<{ quantity: number }>) || [];
    const item_count = items.reduce((sum, i) => sum + Number(i.quantity || 0), 0);

    // Return status & summary ONLY — never expose customer name, phone, or address
    return res.status(200).json({
      tracking: {
        order_number: order.order_number,
        status: order.status,
        delivery_zone: order.delivery_zone,
        total_bdt: order.total_bdt,
        item_count,
        created_at: order.created_at,
      },
    });
  } catch (err) {
    console.error('Order tracking error:', err);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to check order status right now.');
  }
}
