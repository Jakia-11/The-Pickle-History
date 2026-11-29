import crypto from 'crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { MAX_CART_LINES, MAX_QTY_PER_LINE } from '../../../shared/constants.ts';
import { addBundleToCartSchema, addToCartSchema } from '../../../shared/schemas.ts';
import { getOrCreateCartId, loadUserCartSummary } from '../../_lib/cartDb.ts';
import { parseBody, sendError, setApiCors } from '../../_lib/http.ts';
import { getSupabaseAdmin, requireAuthUser } from '../../_lib/supabase.ts';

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

  try {
    const cartId = await getOrCreateCartId(admin, user.id);
    const { count: lineCount } = await admin
      .from('cart_items')
      .select('id', { count: 'exact', head: true })
      .eq('cart_id', cartId);

    if ((lineCount ?? 0) >= MAX_CART_LINES) {
      return sendError(res, 400, 'CART_LIMIT_REACHED', `Maximum ${MAX_CART_LINES} lines allowed in cart.`);
    }

    // Handle 3-jar bundle addition
    if (req.body && Array.isArray((req.body as Record<string, unknown>).size_ids)) {
      const parsedBundle = parseBody(addBundleToCartSchema, req.body);
      if (!parsedBundle.ok) {
        return sendError(res, 400, 'VALIDATION_ERROR', parsedBundle.message);
      }

      const countsBySize = new Map<string, number>();
      for (const sizeId of parsedBundle.data.size_ids) {
        countsBySize.set(sizeId, (countsBySize.get(sizeId) || 0) + 1);
      }

      const { data: sizes, error: sizeErr } = await admin
        .from('product_sizes')
        .select('id, label, stock_qty, products!inner(name, is_active)')
        .in('id', Array.from(countsBySize.keys()));

      if (sizeErr || !sizes || sizes.length !== countsBySize.size) {
        return sendError(res, 404, 'NOT_FOUND', 'One or more bundle jars were not found.');
      }

      for (const size of sizes) {
        const needed = countsBySize.get(size.id) || 1;
        const prod = size.products as unknown as { name: string; is_active: boolean };
        if (!prod.is_active || size.stock_qty < needed) {
          return sendError(
            res,
            409,
            'INSUFFICIENT_STOCK',
            `"${prod.name}" (${size.label}) does not have enough jars in stock.`
          );
        }
      }

      const bundleId = crypto.randomUUID();
      const rowsToInsert = Array.from(countsBySize.entries()).map(([size_id, quantity]) => ({
        cart_id: cartId,
        size_id,
        quantity,
        bundle_id: bundleId,
        gift_note: parsedBundle.data.gift_note || null,
      }));

      const { error: insertErr } = await admin.from('cart_items').insert(rowsToInsert);
      if (insertErr) throw new Error(insertErr.message);

      const { summary } = await loadUserCartSummary(admin, user.id);
      return res.status(201).json({ cart: summary });
    }

    // Handle single jar addition
    const parsed = parseBody(addToCartSchema, req.body);
    if (!parsed.ok) {
      return sendError(res, 400, 'VALIDATION_ERROR', parsed.message);
    }

    const { data: size, error: sizeErr } = await admin
      .from('product_sizes')
      .select('id, label, stock_qty, products!inner(name, is_active)')
      .eq('id', parsed.data.size_id)
      .maybeSingle();

    if (sizeErr || !size) {
      return sendError(res, 404, 'NOT_FOUND', 'Selected jar size not found.');
    }

    const prod = size.products as unknown as { name: string; is_active: boolean };
    if (!prod.is_active) {
      return sendError(res, 409, 'PRODUCT_UNAVAILABLE', 'This pickle jar is currently unavailable.');
    }

    const { data: existing } = await admin
      .from('cart_items')
      .select('id, quantity')
      .eq('cart_id', cartId)
      .eq('size_id', parsed.data.size_id)
      .is('bundle_id', null)
      .maybeSingle();

    const newQuantity = (existing?.quantity || 0) + parsed.data.quantity;
    if (newQuantity > MAX_QTY_PER_LINE) {
      return sendError(
        res,
        400,
        'MAX_QTY_EXCEEDED',
        `You can order up to ${MAX_QTY_PER_LINE} jars of the same item.`
      );
    }
    if (size.stock_qty < newQuantity) {
      return sendError(
        res,
        409,
        'INSUFFICIENT_STOCK',
        `Only ${size.stock_qty} jar(s) of "${prod.name}" (${size.label}) left in stock.`
      );
    }

    if (existing) {
      const { error: updateErr } = await admin
        .from('cart_items')
        .update({ quantity: newQuantity })
        .eq('id', existing.id);
      if (updateErr) throw new Error(updateErr.message);
    } else {
      const { error: insertErr } = await admin.from('cart_items').insert({
        cart_id: cartId,
        size_id: parsed.data.size_id,
        quantity: parsed.data.quantity,
      });
      if (insertErr) throw new Error(insertErr.message);
    }

    const { summary } = await loadUserCartSummary(admin, user.id);
    return res.status(201).json({ cart: summary });
  } catch (err) {
    console.error('Add cart item error:', err);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to update your cart.');
  }
}
