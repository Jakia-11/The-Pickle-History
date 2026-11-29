import type { VercelRequest, VercelResponse } from '@vercel/node';
import { updateCartItemSchema, uuidSchema } from '../../../shared/schemas.ts';
import { loadUserCartSummary } from '../../_lib/cartDb.ts';
import { parseBody, sendError, setApiCors } from '../../_lib/http.ts';
import { getSupabaseAdmin, requireAuthUser } from '../../_lib/supabase.ts';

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

  const itemId = typeof req.query.id === 'string' ? req.query.id : '';
  const idCheck = uuidSchema.safeParse(itemId);
  if (!idCheck.success) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Invalid cart item id.');
  }

  try {
    const { data: item, error: itemErr } = await admin
      .from('cart_items')
      .select('id, bundle_id, size_id, carts!inner(user_id), product_sizes!inner(stock_qty, label, products!inner(name))')
      .eq('id', itemId)
      .maybeSingle();

    if (itemErr || !item) {
      return sendError(res, 404, 'NOT_FOUND', 'Cart item not found.');
    }

    const cartOwner = (item.carts as unknown as { user_id: string }).user_id;
    if (cartOwner !== user.id) {
      return sendError(res, 403, 'FORBIDDEN', 'You do not have permission to modify this cart.');
    }

    if (req.method === 'PATCH') {
      if (item.bundle_id) {
        return sendError(
          res,
          400,
          'BUNDLE_ITEM_LOCKED',
          'Bundle jars cannot be resized individually. Remove the bundle to build a new one.'
        );
      }
      const parsed = parseBody(updateCartItemSchema, req.body);
      if (!parsed.ok) {
        return sendError(res, 400, 'VALIDATION_ERROR', parsed.message);
      }
      const sizeInfo = item.product_sizes as unknown as {
        stock_qty: number;
        label: string;
        products: { name: string };
      };
      if (sizeInfo.stock_qty < parsed.data.quantity) {
        return sendError(
          res,
          409,
          'INSUFFICIENT_STOCK',
          `Only ${sizeInfo.stock_qty} jar(s) of "${sizeInfo.products.name}" (${sizeInfo.label}) available.`
        );
      }

      const { error: updErr } = await admin
        .from('cart_items')
        .update({ quantity: parsed.data.quantity })
        .eq('id', itemId);
      if (updErr) throw new Error(updErr.message);

      const { summary } = await loadUserCartSummary(admin, user.id);
      return res.status(200).json({ cart: summary });
    }

    if (req.method === 'DELETE') {
      if (item.bundle_id) {
        // Delete entire bundle group so partial un-discounted items don't remain unexpectedly
        const { error: delBundleErr } = await admin
          .from('cart_items')
          .delete()
          .eq('bundle_id', item.bundle_id);
        if (delBundleErr) throw new Error(delBundleErr.message);
      } else {
        const { error: delErr } = await admin.from('cart_items').delete().eq('id', itemId);
        if (delErr) throw new Error(delErr.message);
      }

      const { summary } = await loadUserCartSummary(admin, user.id);
      return res.status(200).json({ cart: summary });
    }

    return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Method not allowed.');
  } catch (err) {
    console.error('Cart item mutation error:', err);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to update cart item.');
  }
}
