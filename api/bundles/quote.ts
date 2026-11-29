import type { VercelRequest, VercelResponse } from '@vercel/node';
import { bundleQuoteSchema } from '../../shared/schemas.ts';
import type { BundleQuoteItem } from '../../shared/types.ts';
import { computeBundleQuote, fetchProductsFromDbOrDemo } from '../_lib/catalog.ts';
import { parseBody, sendError, setApiCors } from '../_lib/http.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (setApiCors(req, res)) return;
  if (req.method !== 'POST') {
    return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Only POST is supported.');
  }

  const parsed = parseBody(bundleQuoteSchema, req.body);
  if (!parsed.ok) {
    return sendError(res, 400, 'VALIDATION_ERROR', parsed.message);
  }

  try {
    const products = await fetchProductsFromDbOrDemo();
    const sizeMap = new Map<
      string,
      { product: (typeof products)[number]; size: (typeof products)[number]['sizes'][number] }
    >();
    for (const product of products) {
      for (const size of product.sizes) {
        sizeMap.set(size.id, { product, size });
      }
    }

    const quoteItems: BundleQuoteItem[] = [];
    for (const sizeId of parsed.data.size_ids) {
      const entry = sizeMap.get(sizeId);
      if (!entry) {
        return sendError(res, 404, 'NOT_FOUND', 'One of the selected pickle jars could not be found.');
      }
      if (entry.size.stock_qty <= 0) {
        return sendError(
          res,
          409,
          'OUT_OF_STOCK',
          `"${entry.product.name}" (${entry.size.label}) is currently out of stock.`
        );
      }
      quoteItems.push({
        size_id: entry.size.id,
        product_id: entry.product.id,
        product_name: entry.product.name,
        product_slug: entry.product.slug,
        size_label: entry.size.label,
        price_bdt: entry.size.price_bdt,
        image_url: entry.product.image_urls[0] || '',
        stock_qty: entry.size.stock_qty,
      });
    }

    const quote = computeBundleQuote(quoteItems);
    return res.status(200).json({ quote });
  } catch (err) {
    console.error('Bundle quote error:', err);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to calculate bundle quote.');
  }
}
