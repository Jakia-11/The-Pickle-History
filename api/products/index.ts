import type { VercelRequest, VercelResponse } from '@vercel/node';
import { productQuerySchema } from '../../shared/schemas.ts';
import { fetchProductsFromDbOrDemo, filterAndSortProducts } from '../_lib/catalog.ts';
import { parseBody, sendError, setApiCors } from '../_lib/http.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (setApiCors(req, res)) return;
  if (req.method !== 'GET') {
    return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Only GET is supported.');
  }

  const parsed = parseBody(productQuerySchema, req.query || {});
  if (!parsed.ok) {
    return sendError(res, 400, 'VALIDATION_ERROR', parsed.message);
  }

  try {
    const allProducts = await fetchProductsFromDbOrDemo();
    const filtered = filterAndSortProducts(allProducts, parsed.data);
    const total = filtered.length;
    const { page, limit } = parsed.data;
    const start = (page - 1) * limit;
    const items = filtered.slice(start, start + limit);

    return res.status(200).json({
      products: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    console.error('Products fetch error:', err);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to load pickle jars.');
  }
}
