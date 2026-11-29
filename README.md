# The Pickle Story — Setup & Deployment Guide

Welcome! This guide walks you through publishing **The Pickle Story** on **GitHub**, connecting your **Supabase** database & login system, and hosting it live on **Vercel**—step by step, with no coding needed.

---

## 1. Upload This Project to GitHub

1. Go to [github.com](https://github.com) and sign in (or click **Sign up** to create a free account).
2. Click the **+** icon at the top right and select **New repository**.
3. Name it `the-pickle-story`, leave it **Private** or **Public**, and click **Create repository**.
4. Upload all project files from this workspace into your repository (make sure `.env` is **never** uploaded; `.gitignore` already protects it).

---

## 2. Create Your Supabase Project & Find Your Keys

1. Go to [supabase.com](https://supabase.com) and click **Start your project** (sign in with GitHub).
2. Click **New project**, pick your organization, enter a project name (e.g., `the-pickle-story`), choose a strong database password (save it somewhere safe), pick the **Singapore (`ap-southeast-1`)** region (closest to Bangladesh), and click **Create new project**.
3. Wait ~1 minute until the project finishes setting up.
4. In the left sidebar, click **Project Settings** (gear icon at the bottom) → **API** (or **Data API** / **API Keys**):
   - Copy **Project URL** (`https://xxxxx.supabase.co`).
   - Copy **`anon` `public` key** (safe for the browser).
   - Copy **`service_role` `secret` key** (**KEEP SECRET!** Only paste this into Vercel's private server environment variables—never put it in any `VITE_` variable).

---

## 3. Create Tables & Load the 14 Pickle Jars

1. In your Supabase project's left sidebar, click **SQL Editor**.
2. Click **New query**.
3. Open `supabase/schema.sql` from this repository, copy its entire contents, paste it into the SQL Editor, and click **Run**. You should see `Success. No rows returned`.
4. Click **New query** again.
5. Open `supabase/seed.sql`, copy its entire contents, paste it into the SQL Editor, and click **Run**. This loads all **5 collections**, **14 pickle jars**, **28 jar sizes (250g/500g)**, and sample reviews.

---

## 4. Enable Authentication (Email, Guest Sign-In & Optional Google)

1. In Supabase left sidebar, click **Authentication** → **Providers** (and **Sign In / Up** settings):
   - **Email**: Make sure **Enable Email provider** is turned ON.
   - **Anonymous Sign-Ins (Continue as Guest)**: Under Authentication → **Settings** (or **Providers → Anonymous Sign-Ins**), toggle **Allow anonymous sign-ins** to **ON** and click **Save**. *(This lets visitors browse, build carts, and place demo orders without creating a password first!)*
2. **Optional — Google Sign-In**:
   - In Supabase **Authentication → Providers → Google**, notice the **Callback URL** shown (it looks like `https://YOUR-PROJECT-ID.supabase.co/auth/v1/callback`). Copy it.
   - Go to [console.cloud.google.com](https://console.cloud.google.com), create a project, open **APIs & Services → OAuth consent screen** (choose **External**), and fill in your app name (`The Pickle Story`) and email.
   - Open **Credentials → Create Credentials → OAuth client ID → Web application**.
   - Under **Authorized redirect URIs**, paste the Supabase Callback URL you copied above and click **Create**.
   - Copy the **Client ID** and **Client Secret**, paste them into Supabase **Authentication → Providers → Google**, turn Google **ON**, and click **Save**.
   - *(Note: If you haven't set up Google yet, keep `VITE_GOOGLE_AUTH_ENABLED=false` in Vercel; the site will disable the Google button with a helpful note while Guest and Email login work immediately.)*

---

## 5. Set Supabase Auth URL Configuration

1. In Supabase left sidebar, click **Authentication → URL Configuration**.
2. Set **Site URL** to your live Vercel URL (e.g. `https://the-pickle-story.vercel.app`).
3. Under **Redirect URLs**, add both:
   - `https://the-pickle-story.vercel.app/**`
   - `http://localhost:3000/**`
4. Click **Save**.

---

## 6. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with your GitHub account.
2. Click **Add New… → Project**, select your `the-pickle-story` GitHub repository, and click **Import**.
3. Open the **Environment Variables** section and add each variable:
   - `VITE_SUPABASE_URL` = *(your Supabase Project URL)*
   - `VITE_SUPABASE_ANON_KEY` = *(your Supabase `anon` public key)*
   - `VITE_WHATSAPP_NUMBER` = *(your WhatsApp number with country code, e.g. `8801712345678`)*
   - `VITE_GOOGLE_AUTH_ENABLED` = `false` *(change to `true` only after configuring Google OAuth above)*
   - `SUPABASE_URL` = *(your Supabase Project URL)*
   - `SUPABASE_ANON_KEY` = *(your Supabase `anon` public key)*
   - `SUPABASE_SERVICE_ROLE_KEY` = *(your Supabase `service_role` secret key)*
   - `SITE_URL` = *(your Vercel URL, e.g. `https://the-pickle-story.vercel.app`)*
4. Click **Deploy**. In ~1 minute, Vercel will give you your live website URL!
5. Visit `https://your-site.vercel.app/api/health` in your browser—you should see `"mode":"live"` and `"supabaseReachable":true`.

---

## 7. How to Test Your Live Website

1. **Verify Live Mode**: Make sure the dark "Demo preview" banner at the top is gone and replaced by `"Sun-cured in Dhaka · Inside Dhaka delivery ৳60..."`.
2. **Guest Flow**: Go to **Sign In → Continue as Guest**, add a jar to your cart, refresh the page (the cart item stays saved!), and complete a **Demo Checkout** with your name, `017XXXXXXXX`, and address.
3. **Order Tracking**: Copy your generated Order ID (e.g. `PS-2026-000101`), open **Track Order**, enter the Order ID + phone number, and confirm the dispatch timeline appears.
4. **In-Place Guest Upgrade**: On the Order Confirmation page, enter an email and password to link your guest order permanently to an account.

---

## 8. Troubleshooting Top 10 Common Issues

1. **Top bar still says "Demo preview" after deploying**: Confirm both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are added in Vercel → Settings → Environment Variables, then trigger a **Redeploy**.
2. **"Continue as Guest" fails**: Open Supabase → Authentication → Providers/Settings and turn ON **Allow anonymous sign-ins**.
3. **401 Unauthorized on cart or checkout**: Ensure `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_URL` are set in Vercel Environment Variables (without `VITE_`).
4. **Products list is empty**: You ran `schema.sql` but forgot `seed.sql`. Run `supabase/seed.sql` in the Supabase SQL Editor.
5. **Google Sign-In shows `redirect_uri_mismatch`**: Make sure Google Cloud Console has the exact Supabase callback URL (`https://YOUR-ID.supabase.co/auth/v1/callback`).
6. **Refresh on `/shop` or `/bundle` gives 404**: Verify `vercel.json` is committed in the root of your GitHub repository.
7. **WhatsApp button opens wrong number**: Update `VITE_WHATSAPP_NUMBER` in Vercel (`8801XXXXXXXXX`, digits only) and redeploy.
8. **Checkout says "Insufficient stock"**: Another test order reduced stock in `product_sizes`. Increase `stock_qty` in Supabase Table Editor.
9. **Phone validation error**: Bangladeshi numbers must follow `01XXXXXXXXX` or `+8801XXXXXXXXX` (11 local digits starting with `013`–`019`).
10. **bKash / Nagad checkout asks for TrxID**: Enter any 4+ character demo Transaction ID (e.g. `DEMO1234`), or choose **Cash on Delivery**.

---

## 9. Managing Pickles, Stock & Orders in Supabase Dashboard

- **Add or edit a pickle jar / price / stock**:
  1. Open Supabase → **Table Editor**.
  2. Click `products` to edit jar names, descriptions, batch numbers, or toggle `is_active`.
  3. Click `product_sizes` to edit `price_bdt` (whole BDT numbers like `380`) or `stock_qty`.
- **View and update order status**:
  1. Open Supabase → **Table Editor → `orders`**.
  2. Click any row's `status` cell and change it from `placed` → `packed` → `out_for_delivery` → `delivered`.
  3. Your customer will immediately see the updated timeline on `/track`!
