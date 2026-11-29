import type { VercelRequest, VercelResponse } from '@vercel/node';
import { normalizeBdPhone } from '../shared/constants.ts';
import { checkoutSchema } from '../shared/schemas.ts';
import { loadUserCartSummary } from './_lib/cartDb.ts';
import { parseBody, sendError, setApiCors } from './_lib/http.ts';
import { getSupabaseAdmin, requireAuthUser } from './_lib/supabase.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (setApiCors(req, res)) return;
  if (req.method !== 'POST') {
    return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Only POST is supported.');
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return sendError(res, 503, 'SUPABASE_NOT_CONFIGURED', 'Database is not configured.');
  }

  const user = await requireAuthUser(req);
  if (!user) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Please sign in or continue as guest.');
  }

  const parsed = parseBody(checkoutSchema, req.body);
  if (!parsed.ok) {
    return sendError(res, 400, 'VALIDATION_ERROR', parsed.message);
  }

  try {
    let itemsPayload = parsed.data.items;
    let clearCart = false;

    if (!itemsPayload || itemsPayload.length === 0) {
      const { summary } = await loadUserCartSummary(admin, user.id);
      if (summary.items.length === 0) {
        return sendError(res, 400, 'CART_EMPTY', 'Your jar cart is empty.');
      }
      itemsPayload = summary.items.map((item) => ({
        size_id: item.size_id,
        quantity: item.quantity,
        bundle_group: item.bundle_id,
      }));
      clearCart = true;
    }

    const normalizedPhone = normalizeBdPhone(parsed.data.customer_phone);

    const { data: order, error: rpcErr } = await admin.rpc('create_order_atomic', {
      p_user_id: user.id,
      p_customer_name: parsed.data.customer_name,
      p_customer_phone: normalizedPhone,
      p_customer_address: parsed.data.customer_address,
      p_delivery_zone: parsed.data.delivery_zone,
      p_payment_method: parsed.data.payment_method,
      p_payment_txn_id: parsed.data.payment_txn_id || null,
      p_gift_note: parsed.data.gift_note || null,
      p_items: itemsPayload,
      p_clear_cart: clearCart,
    });

    if (rpcErr) {
      const msg = rpcErr.message || 'Unable to place order.';
      if (msg.includes('INSUFFICIENT_STOCK') || msg.includes('PRODUCT_UNAVAILABLE')) {
        return sendError(res, 409, 'STOCK_CHANGED', msg.replace(/^[A-Z_]+:\s*/, ''));
      }
      if (msg.includes('CART_EMPTY') || msg.includes('INVALID_')) {
        return sendError(res, 400, 'VALIDATION_ERROR', msg.replace(/^[A-Z_]+:\s*/, ''));
      }
      throw new Error(msg);
    }

    // Save latest address preferences to profile
    await admin.from('profiles').upsert({
      id: user.id,
      full_name: parsed.data.customer_name,
      phone: normalizedPhone,
      saved_address: parsed.data.customer_address,
      delivery_zone: parsed.data.delivery_zone,
      is_guest: Boolean(user.is_anonymous),
    });

    return res.status(201).json({ order });
  } catch (err) {
    console.error('Checkout error:', err);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to complete demo checkout right now.');
  }
}
