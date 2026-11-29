import type { VercelRequest, VercelResponse } from '@vercel/node';
import { normalizeBdPhone } from '../shared/constants.ts';
import { profileUpdateSchema } from '../shared/schemas.ts';
import { parseBody, sendError, setApiCors } from './_lib/http.ts';
import { getSupabaseAdmin, requireAuthUser } from './_lib/supabase.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (setApiCors(req, res)) return;

  const admin = getSupabaseAdmin();
  if (!admin) {
    return sendError(
      res,
      503,
      'SUPABASE_NOT_CONFIGURED',
      'Database is not configured. Running in Demo Preview mode.'
    );
  }

  const user = await requireAuthUser(req);
  if (!user) {
    return sendError(res, 401, 'UNAUTHORIZED', 'Please sign in or continue as guest.');
  }

  if (req.method === 'GET') {
    const { data, error } = await admin
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (error) {
      return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to load your profile.');
    }

    if (!data) {
      const { data: created, error: createErr } = await admin
        .from('profiles')
        .insert({
          id: user.id,
          full_name: (user.user_metadata?.full_name as string) || null,
          is_guest: Boolean(user.is_anonymous),
        })
        .select('*')
        .single();
      if (createErr) {
        return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to initialize your profile.');
      }
      return res.status(200).json({ profile: created });
    }

    return res.status(200).json({ profile: data });
  }

  if (req.method === 'PUT') {
    const parsed = parseBody(profileUpdateSchema, req.body);
    if (!parsed.ok) {
      return sendError(res, 400, 'VALIDATION_ERROR', parsed.message);
    }

    const { data, error } = await admin
      .from('profiles')
      .upsert({
        id: user.id,
        full_name: parsed.data.full_name,
        phone: normalizeBdPhone(parsed.data.phone),
        saved_address: parsed.data.saved_address,
        delivery_zone: parsed.data.delivery_zone,
        is_guest: Boolean(user.is_anonymous),
      })
      .select('*')
      .single();

    if (error) {
      return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to update your profile.');
    }

    return res.status(200).json({ profile: data });
  }

  return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Method not allowed.');
}
