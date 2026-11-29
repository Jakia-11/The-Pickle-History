import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ZodError, type ZodType } from 'zod';

export function sendError(
  res: VercelResponse,
  status: number,
  code: string,
  message: string
) {
  return res.status(status).json({ error: { code, message } });
}

export function setApiCors(req: VercelRequest, res: VercelResponse): boolean {
  const siteUrl = process.env.SITE_URL;
  const origin = typeof req.headers.origin === 'string' ? req.headers.origin : '';
  if (origin && siteUrl && origin === siteUrl) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true;
  }
  return false;
}

export function parseBody<T>(schema: ZodType<T>, raw: unknown): { ok: true; data: T } | { ok: false; message: string } {
  try {
    const data = schema.parse(raw);
    return { ok: true, data };
  } catch (err) {
    if (err instanceof ZodError) {
      const first = err.issues[0];
      return { ok: false, message: first?.message || 'Invalid request data' };
    }
    return { ok: false, message: 'Invalid request payload' };
  }
}

// Simple sliding-window rate limiter for public POST endpoints
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(
  req: VercelRequest,
  bucketKey: string,
  maxRequests = 12,
  windowMs = 60_000
): boolean {
  const fwd = req.headers['x-forwarded-for'];
  const ip = (Array.isArray(fwd) ? fwd[0] : fwd)?.split(',')[0]?.trim() || 'local';
  const key = `${bucketKey}:${ip}`;
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (timestamps.length >= maxRequests) {
    rateBuckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return true;
}
