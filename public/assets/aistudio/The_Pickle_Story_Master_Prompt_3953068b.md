# MASTER PROMPT: Build "The Pickle Story" Website (Full-Stack)

You are a senior software architect, full-stack TypeScript developer, UI/UX designer and QA engineer. Build the **complete** website for **The Pickle Story**, an artisanal Bangladeshi achar (pickle) brand, end to end, in one GitHub repository that deploys to Vercel with no separate backend server.

I am a **non-programmer**. Make every technical decision yourself. Never ask me to write, edit or understand code. Where I must act (create an account, click a setting, copy a key), tell me exactly where to click and what to copy, in plain language.

---

## 0. Brand and design source (read first)

- **Brand:** The Pickle Story. Sun-cured, small-batch Bangladeshi achar in glass jars (boyam) made with cold-pressed mustard oil, no artificial preservatives. Customers: households and gift buyers in Bangladesh. Prices in **BDT (৳)**.
- **Purpose:** an authentic, trustworthy, emotionally warm online store where people discover pickles, understand flavour profiles, build custom bundles, and order easily with local methods (Cash on Delivery, bKash, Nagad) or WhatsApp.
- **Design reference:** the attached Google Stitch export `stitch_aura_studio_fashion_website/` (the folder name says "aura", ignore it; the content is The Pickle Story). Each screen folder has `code.html` (exact Tailwind markup, colours, spacing) and `screen.png` (visual target):
  - `home_heritage_showcase_desktop` (Home)
  - `artisanal_cellar_shop_desktop` (Shop / catalogue)
  - `pickle_jar_details_desktop` (Product detail)
  - `bundle_checkout_desktop` (Bundle builder + checkout)
  - `rooftop_heritage/DESIGN.md` (design system "Rooftop Heritage")
- **Follow the Stitch designs as closely as possible.** Open every `code.html` and `screen.png`, and reproduce layout, copy tone, components and interactions. Design the tablet and mobile versions yourself in the same style.
- **Design tokens (use as the Tailwind theme):** Tamarind Bark `#4A2511` (primary), Turmeric Gold `#D99B26` (accent, focus), Olive `#556B2F` (trust badges), Sunlit Cream `#FAF5EB` (canvas), Sandstone `#F4EBD9` (containers), Raw Jute `#E8DCC4` (borders), Chili Seed `#B23B15` (heat, urgent, cart badge). Fonts: Playfair Display (headings) and Plus Jakarta Sans (body, prices, Bengali labels). Radii 0.25rem / 0.5rem; warm tamarind-tinted shadows; max container 1280px; breakpoints mobile 0-599, tablet 600-1023, desktop 1024+. Primary button: tamarind background, white text. WhatsApp button: deep green. No blue focus rings; use gold.
- Keep the bilingual touch from the designs (e.g., Spice ঝাল, Tanginess টক, Sweetness মিষ্টি; Bengali taglines; ঠিকানা ও যোগাযোগ, পেমেন্ট পদ্ধতি).

---

## 1. Technology (fixed)

- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS + React Router + TanStack Query. Material Symbols or Lucide icons.
- **Backend:** Node.js + TypeScript **Vercel Serverless Functions** in `/api` (same repo; no Express server process).
- **Database/Auth:** Supabase PostgreSQL + Supabase Auth (JWT) + Row Level Security.
- **Hosting:** GitHub + Vercel. No Gemini, Claude or any paid AI API required for the site to function.

---

## 2. Frontend requirements

**Pages:** Home, Shop, Product Detail, Build-Your-Own 3-Jar Bundle, Cart (slide-out drawer plus full page), Checkout (demo), Order Confirmation, Order Tracking, Wishlist, Login/Register (Continue with Google, email, **Continue as Guest**), Profile and Order History, Our Story / Craft, Contact, 404.

- **Home:** announcement bar; header (logo, nav: Home, Collections, Bundle Builder, Our Story, Contact; search; WhatsApp Order button; cart badge; account icon); hero with sunlit jar photography and "Explore the Batch" / "Shop All Achar" CTA plus the WhatsApp Quick Order; hero stats (days sun-cured, % cold-pressed oil, 0 g preservatives); heritage trust strip (Ghani pressed oil, sun-steeped, zero preservatives, farm-gate spices); featured collections (Dadi's Classics, Fiery Naga, etc.); **"Shop by Meal Pairing"** interactive filter (Khichuri, Kacchi Biryani, Dal-Bhat, Paratha, Panta Ilish); bestseller cards; dark "Build Your 3-Jar Box" section with live slots and discount; testimonials; footer with heritage pantry links, support info, trusted payment badges (bKash, Nagad, Cash on Delivery); floating WhatsApp quick-order button; newsletter/seasonal-alert signup (phone or email) for limited batches such as Amra or Chalta.
- **Shop:** filter tabs by Collection (Classics, Naga Reserve, Feast, Seasonal, Gift Boxes); filters by taste profile and meal pairing; search; sorting (newest, price low/high, spiciest, popular); product cards with badges (Batch #, Extreme Heat), Spice/Tanginess/Sweetness 5-dot meters, "Pairs Best With" chips, jar weight, price in ৳, wishlist heart and **Quick Add**.
- **Product Detail:** image gallery (jar photos plus ingredient flat-lay); flavour meters; **Batch and Origin card** (batch/harvest date, regional origin such as Sylheti Naga, Rajshahi Mango, Pabna Mustard Oil); jar size selector (250g / 500g, with price per size); Add to Jar/Cart; wishlist; **"Order via WhatsApp"** button that opens `wa.me` with a pre-filled message of product, size and quantity; the 21-day solar curing journey section; verified reviews section; related products.
- **Bundle Builder:** step-by-step 3-slot selector, pick any 3 jars from any collection, live price, automatic bundle discount (default as shown in the design, configurable from one constants file), optional gift note, add-bundle-to-cart.
- **Our Story / Craft:** rooftop sun-curing narrative, hygiene standards, glass jar sterilisation, pure spice sourcing, in the Stitch visual style.
- **Cart and Checkout:** slide-out drawer plus checkout page; **guest-friendly** (name, phone, address only); delivery zone selector (**Inside Dhaka ৳60 / Outside Dhaka ৳120**); payment selector: Cash on Delivery, bKash, Nagad (for bKash/Nagad show a TrxID input) **as a demo only**, clearly labelled "Demo checkout, no payment is taken".
- **Order Tracking:** enter Order ID + phone number to see the status timeline: Order Placed, Packed, Out for Delivery, Delivered.
- Responsive on phone, tablet, desktop (collapsible nav, filter drawer, sticky Add to Cart bar on mobile, 1-2 column product grid on phones).
- Reusable components: Button variants, ProductCard, TasteMeter, PairingChip, TrustBadge, SizeSelector, QuantityStepper, CartDrawer, BundleSlot, FilterPanel, Toast, Skeleton, Modal, EmptyState, ErrorBoundary, ProtectedRoute.
- Loading indicators, success toasts and human-readable errors everywhere; empty states; keyboard focus styles; alt text.
- Product images must not depend on files I supply: use real photo URLs with graceful fallbacks or generated placeholders in `/public/images`; a missing image must never break layout.

---

## 3. Backend (Vercel Serverless Functions, TypeScript)

Implement under `/api`:

- `GET /api/products` (q, collection, pairing, spice/tang/sweet ranges, sort, pagination), `GET /api/products/[slug]`, `GET /api/collections`
- `GET /api/profile`, `PUT /api/profile`
- `GET /api/cart`, `POST /api/cart/items`, `PATCH /api/cart/items/[id]`, `DELETE /api/cart/items/[id]`, `DELETE /api/cart`
- `POST /api/bundles/quote` (validates 3 jars, returns price and discount)
- `GET /api/wishlist`, `POST /api/wishlist`, `DELETE /api/wishlist/[productId]`
- `POST /api/checkout`, `GET /api/orders`, `GET /api/orders/[id]`
- `POST /api/orders/track` (Order ID + phone, rate-limited, returns status only, no other personal data)
- `POST /api/newsletter` (phone or email for seasonal alerts)
- `GET /api/health` (reports whether Supabase is configured/reachable; never reveals secrets)

Rules for every endpoint:

1. **Validate all input** with Zod (types, UUIDs, ranges, lengths; Bangladeshi phone format `01XXXXXXXXX` / `+8801XXXXXXXXX`). Return consistent errors `{ "error": { "code", "message" } }` with correct 400/401/403/404/409/500 codes.
2. **Authorization:** verify `Authorization: Bearer <access_token>` with Supabase (`auth.getUser`); derive user id from the verified token only, never from client input. Catalogue reads, newsletter and order tracking are public; cart, wishlist, profile and orders need a valid token (anonymous guest tokens count).
3. **Server-side pricing:** the client never sends prices. At checkout the server loads current prices and stock, recomputes line totals, bundle discount, delivery fee (৳60 Inside Dhaka, ৳120 Outside Dhaka) and grand total, validates stock, and writes the order plus price-snapshotted order items **atomically** (Postgres function/RPC). Return 409 with a clear message on stock or price change. Generate a readable order number (e.g., `PS-2026-000123`).
4. Service-role key is used **only inside serverless functions**, and every query is still scoped to the verified user.
5. Sensible limits (max quantity per line, max cart lines, request size) and basic rate limiting on public POST endpoints.
6. Shared types and Zod schemas in `/shared` so frontend and backend use identical shapes.

---

## 4. Database (Supabase PostgreSQL)

Deliver `supabase/schema.sql` (tables, constraints, indexes, RLS, triggers, functions) and `supabase/seed.sql`, safe to paste into the Supabase SQL Editor and re-runnable where possible.

**Tables:**
- `profiles` (id = auth user id, full_name, phone, saved address, delivery_zone, is_guest; auto-created by trigger on new auth user)
- `collections` (id, name, slug, description, image_url, sort_order)
- `products` (id, collection_id, name, slug, description, story, spice_score, tangy_score, sweet_score (1-5), meal_pairings text[], batch_number, batch_date, regional_origin, stock_status, is_featured, is_active, image_urls text[])
- `product_sizes` (id, product_id, label e.g. 250g/500g, weight_g, price_bdt integer, stock_qty, sku unique)
- `carts`, `cart_items` (size_id, quantity > 0, unique per cart+size; also support bundle groups via `bundle_id`)
- `wishlists` / `wishlist_items`
- `orders` (id, order_number, user_id, status [placed, packed, out_for_delivery, delivered, cancelled], subtotal_bdt, bundle_discount_bdt, delivery_fee_bdt, total_bdt, delivery_zone, payment_method [cod, bkash, nagad], payment_txn_id, customer name/phone/address, gift_note, created_at)
- `order_items` (order_id, size_id, product_name_snapshot, size_label, unit_price_bdt, quantity, line_total_bdt, bundle_group)
- `newsletter_subscribers` (phone or email, created_at, unique)
- `contact_messages`

**RLS on every table:** catalogue tables are publicly readable and not client-writable; profiles, carts, wishlists, orders and order items are accessible only by the owning `auth.uid()`; orders are created only through the checkout function; newsletter and contact are insert-only for the public.

**Seed data (realistic, BDT):** 4-5 collections (Dadi's Rooftop Classics, Naga Reserve, Feast Pickles, Seasonal Harvest, Gift Boxes) and **at least 14 products** (the Stitch home screen says "View All 14 Jars"). Include those shown in the design: Rooftop Roast Sweet & Sour Mango (Rajshahi, ৳380), Fiery Sylheti Naga Morich & Garlic (৳450, heat 5/5), Old Dhaka Slow-Cooked Beef Achar (৳650), plus others such as Kacha Aam Tok-Jhal, Roshun Morich (Garlic), Topa Kuler Achar, Naga Jolokia Flame Infusion, Shorisha Ilish Tel. Give each realistic scores, pairings, batch dates, origins, 250g/500g prices, stock, and a couple of out-of-stock cases. Cart, wishlist and orders live in the database, so everything persists after refresh or reopening.

---

## 5. Authentication and accounts

1. **Supabase Auth with JWT**; the browser uses only the public URL and anon key.
2. **Methods:** Continue with Google (OAuth), email registration and login, and a clearly visible **Continue as Guest** using Supabase **anonymous sign-in**. Visitors can browse the whole catalogue without signing in. Guests get a real user id, so cart, wishlist and demo checkout work with the same RLS and backend validation.
3. Order tracking also works with Order ID + phone number, without logging in.
4. On the Order Confirmation screen, offer to **upgrade the guest account in place** (link email or Google) so past orders and saved addresses are kept, with one-click reorder for signed-in users.
5. Secure sign-out clears session and cached data; expired sessions refresh silently or redirect with a friendly message.
6. Guest access must work right after database setup **even if Google sign-in is not configured yet**; if Google is not set up, disable that button with a short note instead of a broken flow.
7. Never expose the service-role key, DB password or JWT secret. Only `VITE_` public values reach the browser.

---

## 6. System integration

- Every button calls the correct `/api` route; no dead buttons; no console errors on core flows.
- One frontend API client attaches the token and normalises errors. Same field names and types end to end; BDT as integers.
- Configuration only through environment variables; no in-memory production storage.
- `vercel.json` routes `/api/*` to functions and rewrites other paths to `index.html` so refresh and deep links work.
- Scripts: `dev` (frontend + API locally, e.g., via `vercel dev`), `build`, `typecheck`, `lint`.

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_WHATSAPP_NUMBER=
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SITE_URL=
```

---

## 7. No credentials yet: Demo Preview

If Supabase variables are missing, run in **Demo Preview mode** with bundled sample data and a permanent visible banner: "Demo preview: sample data, not connected to a database. Carts and orders will not be saved." Never present demo data as a live database. When variables are added, switch to live mode automatically and let `/api/health` confirm it.

---

## 8. Deliverables

Generate the **entire project**: all frontend, `/api` functions, `/shared`, `supabase/schema.sql`, `supabase/seed.sql`, `package.json` with all dependencies and scripts, TypeScript/Vite/Tailwind/PostCSS config, `vercel.json`, `.env.example` (no secrets), `.gitignore` (excluding `.env`), and `README.md`.

**README, click-by-click for a beginner:**
1. Create a GitHub account and repository; upload the files.
2. Create a Supabase project; where to find the Project URL, anon key and service-role key (and which is secret).
3. Open the SQL Editor, run `schema.sql`, then `seed.sql`.
4. Enable Authentication: Email, **Anonymous sign-ins**, and Google (step-by-step Google Cloud OAuth client creation, the exact redirect URI to paste, where to paste Client ID and Secret).
5. Set Supabase Auth URL configuration (Site URL and redirect URLs for the Vercel domain and localhost).
6. Create a Vercel account, import the repo, add each environment variable, deploy.
7. How to test the live site (guest flow, sign-up, order, tracking) and a troubleshooting list of the 10 most likely errors.
8. How I add or edit a pickle, price or stock level in the Supabase dashboard, and how I view and update order status.

---

## 9. Testing and quality assurance

Run and fix until clean: type check, lint, production build, broken-link check, API tests for products, cart, wishlist, bundle pricing, checkout totals, delivery fees, order tracking, authorization (one user cannot read another's cart or orders) and the guest flow; verify mobile, tablet and desktop layouts and fidelity to the Stitch screens.

End with an **honest test report**: (a) tests actually executed, with results; (b) tests that **need my external accounts** (live Supabase, anonymous sign-in toggle, Google OAuth, Vercel deployment), with the exact steps for me to confirm each. Never claim a test passed if it was not run.

---

## 10. Working method

1. State your architecture and file tree briefly.
2. Generate **all files in full** (no placeholders, no "rest of code here"). If output limits are reached, continue in clearly numbered parts without omitting anything.
3. Finish with the README, the test report, and a short "What I need to do next" list.
