import type { VercelRequest, VercelResponse } from '@vercel/node';
import { contactMessageSchema } from '../shared/schemas.ts';
import { checkRateLimit, parseBody, sendError, setApiCors } from './_lib/http.ts';
import { getSupabaseAdmin } from './_lib/supabase.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (setApiCors(req, res)) return;
  if (req.method !== 'POST') {
    return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Only POST is supported.');
  }

  if (!checkRateLimit(req, 'contact', 8, 60_000)) {
    return sendError(res, 429, 'RATE_LIMITED', 'Too many messages. Please try again in a minute.');
  }

  const parsed = parseBody(contactMessageSchema, req.body);
  if (!parsed.ok) {
    return sendError(res, 400, 'VALIDATION_ERROR', parsed.message);
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return res.status(201).json({
      ok: true,
      mode: 'demo',
      message: 'Message received in Demo Preview mode.',
    });
  }

  try {
    const { error } = await admin.from('contact_messages').insert(parsed.data);
    if (error) throw new Error(error.message);

    return res.status(201).json({
      ok: true,
      message: 'Dhonnobad! Our Dhaka kitchen team will reply shortly.',
    });
  } catch (err) {
    console.error('Contact message error:', err);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to send your message right now.');
  }
}
