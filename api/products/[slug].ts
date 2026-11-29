import type { VercelRequest, VercelResponse } from '@vercel/node';
import { DEMO_PRODUCTS } from '../../shared/demoData.ts';
import { fetchProductsFromDbOrDemo } from '../_lib/catalog.ts';
import { sendError, setApiCors } from '../_lib/http.ts';
import { getSupabaseAdmin } from '../_lib/supabase.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (setApiCors(req, res)) return;
  if (req.method !== 'GET') {
    return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Only GET is supported.');
  }

  const slug = typeof req.query.slug === 'string' ? req.query.slug.trim() : '';
  if (!slug) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Product slug is required.');
  }

  try {
    const products = await fetchProductsFromDbOrDemo();
    const product = products.find((p) => p.slug === slug);

    if (!product) {
      return sendError(res, 404, 'NOT_FOUND', 'Pickle jar not found.');
    }

    const admin = getSupabaseAdmin();
    let reviews = product.reviews || [];
    if (admin) {
      const { data: dbReviews } = await admin
        .from('product_reviews')
        .select('*')
        .eq('product_id', product.id)
        .order('created_at', { ascending: false });
      if (dbReviews) {
        reviews = dbReviews;
      }
    } else {
      const demo = DEMO_PRODUCTS.find((p) => p.slug === slug);
      reviews = demo?.reviews || [];
    }

    const related = products
      .filter((p) => p.id !== product.id && (p.collection_id === product.collection_id || p.is_featured))
      .slice(0, 3);

    return res.status(200).json({
      product: { ...product, reviews },
      related,
    });
  } catch (err) {
    console.error('Product detail error:', err);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to load pickle jar details.');
  }
}
