import type { VercelRequest, VercelResponse } from '@vercel/node';
import { fetchCollectionsFromDbOrDemo } from './_lib/catalog.ts';
import { sendError, setApiCors } from './_lib/http.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (setApiCors(req, res)) return;
  if (req.method !== 'GET') {
    return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Only GET is supported.');
  }

  try {
    const collections = await fetchCollectionsFromDbOrDemo();
    return res.status(200).json({ collections });
  } catch (err) {
    console.error('Collections fetch error:', err);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to load pickle collections.');
  }
}
