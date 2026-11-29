import assert from 'node:assert/strict';
import http from 'node:http';
import {
  BD_PHONE_REGEX,
  BUNDLE_DISCOUNT_PERCENT,
  DELIVERY_ZONES,
  normalizeBdPhone,
} from '../shared/constants.ts';
import { DEMO_PRODUCTS } from '../shared/demoData.ts';
import { checkoutSchema } from '../shared/schemas.ts';

process.env.NODE_ENV = 'test';

async function runTests() {
  const { createApp } = await import('../server.ts');
  const app = await createApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  assert(address && typeof address === 'object');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  let passed = 0;
  async function test(name: string, fn: () => Promise<void> | void) {
    await fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  }

  try {
    await test('GET /api/health returns ok and never leaks secret env keys', async () => {
      const res = await fetch(`${baseUrl}/api/health`);
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.status, 'ok');
      assert.ok(body.mode === 'demo' || body.mode === 'live');
      const serialized = JSON.stringify(body);
      assert.equal(serialized.includes('SERVICE_ROLE'), false);
    });

    await test('GET /api/collections returns 5 collections', async () => {
      const res = await fetch(`${baseUrl}/api/collections`);
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.collections.length, 5);
    });

    await test('GET /api/products returns all 14 jars and supports filters & sorting', async () => {
      const allRes = await fetch(`${baseUrl}/api/products?limit=50`);
      assert.equal(allRes.status, 200);
      const allBody = await allRes.json();
      assert.equal(allBody.products.length, 14);

      const nagaRes = await fetch(`${baseUrl}/api/products?collection=naga-reserve`);
      const nagaBody = await nagaRes.json();
      assert.ok(nagaBody.products.length >= 2);
      assert.ok(nagaBody.products.every((p: { spice_score: number }) => p.spice_score >= 4));

      const khichuriRes = await fetch(`${baseUrl}/api/products?pairing=Khichuri`);
      const khichuriBody = await khichuriRes.json();
      assert.ok(khichuriBody.products.length >= 5);

      const sortedRes = await fetch(`${baseUrl}/api/products?sort=price_asc`);
      const sortedBody = await sortedRes.json();
      const firstMin = Math.min(...sortedBody.products[0].sizes.map((s: { price_bdt: number }) => s.price_bdt));
      const lastMin = Math.min(
        ...sortedBody.products[sortedBody.products.length - 1].sizes.map((s: { price_bdt: number }) => s.price_bdt)
      );
      assert.ok(firstMin <= lastMin);
    });

    await test('GET /api/products/[slug] returns product details and 404 for unknown slug', async () => {
      const res = await fetch(`${baseUrl}/api/products/rooftop-roast-sweet-sour-mango`);
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.product.name, 'Rooftop Roast Sweet & Sour Mango');
      assert.equal(body.product.sizes[0].price_bdt, 380);

      const missing = await fetch(`${baseUrl}/api/products/non-existent-jar-xyz`);
      assert.equal(missing.status, 404);
      const errBody = await missing.json();
      assert.equal(errBody.error.code, 'NOT_FOUND');
    });

    await test('POST /api/bundles/quote computes exact 15% discount and rejects invalid/out-of-stock jars', async () => {
      const s1 = DEMO_PRODUCTS[0].sizes[0]; // 380
      const s2 = DEMO_PRODUCTS[1].sizes[0]; // 450
      const s3 = DEMO_PRODUCTS[2].sizes[0]; // 650

      const res = await fetch(`${baseUrl}/api/bundles/quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ size_ids: [s1.id, s2.id, s3.id] }),
      });
      assert.equal(res.status, 200);
      const body = await res.json();
      const expectedSub = 380 + 450 + 650; // 1480
      const expectedDisc = Math.round((expectedSub * BUNDLE_DISCOUNT_PERCENT) / 100); // 222
      assert.equal(body.quote.subtotal_bdt, expectedSub);
      assert.equal(body.quote.bundle_discount_bdt, expectedDisc);
      assert.equal(body.quote.total_bdt, expectedSub - expectedDisc);

      // Reject 2-jar quote
      const badCount = await fetch(`${baseUrl}/api/bundles/quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ size_ids: [s1.id, s2.id] }),
      });
      assert.equal(badCount.status, 400);

      // Reject out-of-stock jar (Amra Kasundi)
      const oosSize = DEMO_PRODUCTS.find((p) => p.slug === 'amra-kasundi-hog-plum')!.sizes[0];
      const oosRes = await fetch(`${baseUrl}/api/bundles/quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ size_ids: [s1.id, s2.id, oosSize.id] }),
      });
      assert.equal(oosRes.status, 409);
    });

    await test('Protected routes reject unauthenticated access cleanly', async () => {
      for (const route of ['/api/profile', '/api/cart', '/api/wishlist', '/api/orders']) {
        const res = await fetch(`${baseUrl}${route}`);
        assert.ok(res.status === 401 || res.status === 503, `${route} returned ${res.status}`);
      }
      const checkoutRes = await fetch(`${baseUrl}/api/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      assert.ok(checkoutRes.status === 401 || checkoutRes.status === 503);
    });

    await test('Zod schemas validate BD phone numbers, delivery fees, and bKash/Nagad TrxID rules', () => {
      assert.equal(BD_PHONE_REGEX.test('01712345678'), true);
      assert.equal(BD_PHONE_REGEX.test('+8801812345678'), true);
      assert.equal(BD_PHONE_REGEX.test('12345'), false);
      assert.equal(normalizeBdPhone('+8801712345678'), '01712345678');

      assert.equal(DELIVERY_ZONES.inside_dhaka.feeBdt, 60);
      assert.equal(DELIVERY_ZONES.outside_dhaka.feeBdt, 120);

      const validCod = checkoutSchema.safeParse({
        customer_name: 'Ayesha Rahman',
        customer_phone: '01712345678',
        customer_address: 'House 14, Road 6, Dhanmondi, Dhaka',
        delivery_zone: 'inside_dhaka',
        payment_method: 'cod',
      });
      assert.equal(validCod.success, true);

      const bkashNoTrx = checkoutSchema.safeParse({
        customer_name: 'Ayesha Rahman',
        customer_phone: '01712345678',
        customer_address: 'House 14, Road 6, Dhanmondi, Dhaka',
        delivery_zone: 'outside_dhaka',
        payment_method: 'bkash',
        payment_txn_id: '',
      });
      assert.equal(bkashNoTrx.success, false);
    });

    await test('POST /api/newsletter & /api/contact validate input and accept valid submissions', async () => {
      const badNews = await fetch(`${baseUrl}/api/newsletter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact: 'bad' }),
      });
      assert.equal(badNews.status, 400);

      const okNews = await fetch(`${baseUrl}/api/newsletter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact: '01712345678' }),
      });
      assert.equal(okNews.status, 201);

      const okContact = await fetch(`${baseUrl}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Tanvir Hossain',
          phone_or_email: '01712345678',
          subject: 'Eid Gift Box Inquiry',
          message: 'Looking for 15 custom 3-jar gift boxes for Dhaka delivery.',
        }),
      });
      assert.equal(okContact.status, 201);
    });

    await test('POST /api/orders/track validates order number and phone', async () => {
      const badTrack = await fetch(`${baseUrl}/api/orders/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_number: 'PS', phone: '123' }),
      });
      assert.equal(badTrack.status, 400);
    });

    console.log(`\nAll ${passed} API & business-logic tests passed.`);
  } finally {
    server.close();
  }
}

runTests().catch((err) => {
  console.error('Test suite failed:', err);
  process.exit(1);
});
