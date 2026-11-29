import type { VercelRequest, VercelResponse } from '@vercel/node';
import { BD_PHONE_REGEX, normalizeBdPhone } from '../shared/constants.ts';
import { newsletterSchema } from '../shared/schemas.ts';
import { checkRateLimit, parseBody, sendError, setApiCors } from './_lib/http.ts';
import { getSupabaseAdmin } from './_lib/supabase.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (setApiCors(req, res)) return;
  if (req.method !== 'POST') {
    return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Only POST is supported.');
  }

  if (!checkRateLimit(req, 'newsletter', 10, 60_000)) {
    return sendError(res, 429, 'RATE_LIMITED', 'Too many requests. Please try again shortly.');
  }

  const parsed = parseBody(newsletterSchema, req.body);
  if (!parsed.ok) {
    return sendError(res, 400, 'VALIDATION_ERROR', parsed.message);
  }

  const contact = BD_PHONE_REGEX.test(parsed.data.contact)
    ? normalizeBdPhone(parsed.data.contact)
    : parsed.data.contact.toLowerCase();

  const admin = getSupabaseAdmin();
  if (!admin) {
    return res.status(201).json({
      ok: true,
      mode: 'demo',
      message: 'Demo alert recorded. Connect Supabase to save seasonal alert subscribers.',
    });
  }

  try {
    const { error } = await admin
      .from('newsletter_subscribers')
      .upsert({ contact }, { onConflict: 'contact' });

    if (error) throw new Error(error.message);

    return res.status(201).json({
      ok: true,
      message: 'You are on the list for our next Amra, Chalta & seasonal harvest batches!',
    });
  } catch (err) {
    console.error('Newsletter error:', err);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to save seasonal alert subscription.');
  }
}
