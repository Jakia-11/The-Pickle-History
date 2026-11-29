import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin, isSupabaseConfigured } from './_lib/supabase.ts';
import { setApiCors } from './_lib/http.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (setApiCors(req, res)) return;

  const supabaseConfigured = isSupabaseConfigured();
  let supabaseReachable = false;

  if (supabaseConfigured) {
    const admin = getSupabaseAdmin();
    if (admin) {
      try {
        const { error } = await admin.from('collections').select('id').limit(1);
        supabaseReachable = !error;
      } catch {
        supabaseReachable = false;
      }
    }
  }

  return res.status(200).json({
    status: 'ok',
    mode: supabaseConfigured && supabaseReachable ? 'live' : 'demo',
    supabaseConfigured,
    supabaseReachable,
    googleOAuthEnabled: process.env.VITE_GOOGLE_AUTH_ENABLED === 'true',
    timestamp: new Date().toISOString(),
  });
}
