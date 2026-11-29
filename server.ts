import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import type { VercelRequest, VercelResponse } from '@vercel/node';

import healthHandler from './api/health.ts';
import collectionsHandler from './api/collections.ts';
import productsHandler from './api/products/index.ts';
import productSlugHandler from './api/products/[slug].ts';
import profileHandler from './api/profile.ts';
import cartHandler from './api/cart/index.ts';
import cartItemsHandler from './api/cart/items/index.ts';
import cartItemIdHandler from './api/cart/items/[id].ts';
import bundleQuoteHandler from './api/bundles/quote.ts';
import wishlistHandler from './api/wishlist/index.ts';
import wishlistProductHandler from './api/wishlist/[productId].ts';
import checkoutHandler from './api/checkout.ts';
import ordersHandler from './api/orders/index.ts';
import orderIdHandler from './api/orders/[id].ts';
import orderTrackHandler from './api/orders/track.ts';
import newsletterHandler from './api/newsletter.ts';
import contactHandler from './api/contact.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function wrapVercel(
  handler: (req: VercelRequest, res: VercelResponse) => unknown | Promise<unknown>
) {
  return async (req: Request, res: Response) => {
    // Merge Express route params into req.query just like Vercel dynamic routes
    req.query = { ...req.query, ...req.params };
    try {
      await handler(req as unknown as VercelRequest, res as unknown as VercelResponse);
    } catch (err) {
      console.error('Unhandled API error:', err);
      if (!res.headersSent) {
        res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
      }
    }
  };
}

export async function createApp() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  // Mount Vercel Serverless Function handlers for local development & preview
  app.all('/api/health', wrapVercel(healthHandler));
  app.all('/api/collections', wrapVercel(collectionsHandler));
  app.all('/api/products', wrapVercel(productsHandler));
  app.all('/api/products/:slug', wrapVercel(productSlugHandler));
  app.all('/api/profile', wrapVercel(profileHandler));
  app.all('/api/cart', wrapVercel(cartHandler));
  app.all('/api/cart/items', wrapVercel(cartItemsHandler));
  app.all('/api/cart/items/:id', wrapVercel(cartItemIdHandler));
  app.all('/api/bundles/quote', wrapVercel(bundleQuoteHandler));
  app.all('/api/wishlist', wrapVercel(wishlistHandler));
  app.all('/api/wishlist/:productId', wrapVercel(wishlistProductHandler));
  app.all('/api/checkout', wrapVercel(checkoutHandler));
  app.all('/api/orders/track', wrapVercel(orderTrackHandler));
  app.all('/api/orders', wrapVercel(ordersHandler));
  app.all('/api/orders/:id', wrapVercel(orderIdHandler));
  app.all('/api/newsletter', wrapVercel(newsletterHandler));
  app.all('/api/contact', wrapVercel(contactHandler));

  if (process.env.NODE_ENV !== 'production' && process.env.NODE_ENV !== 'test') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist/index.html'));
    });
  }

  return app;
}

if (process.env.NODE_ENV !== 'test') {
  const port = Number(process.env.PORT || 3000);
  createApp().then((app) => {
    app.listen(port, '0.0.0.0', () => {
      console.log(`The Pickle Story dev server listening on http://localhost:${port}`);
    });
  });
}
