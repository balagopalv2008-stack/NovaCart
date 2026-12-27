# NovaCart

A modern, responsive eCommerce storefront built with React, TypeScript, Tailwind CSS, Supabase, and Stripe test-mode checkout.

## Features

- Premium landing page with hero, categories, featured products, and latest arrivals
- Product listing with category filters, price slider, sorting, and live search
- Product detail pages with quantity selection and related products
- Email/password registration and login (Supabase Auth)
- Shopping cart with quantity controls, saved per user in the database — it persists across refreshes and devices
- Checkout page with live order summary (subtotal, shipping, tax) and Stripe test-mode payment
- Order history page with payment confirmation state
- Loading skeletons, error messages, and empty states throughout

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file based on `.env.example` and fill in your project values:

   ```bash
   cp .env.example .env
   ```

   - `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` come from your Supabase project (Settings → API).
   - The Stripe secret key (`STRIPE_SECRET_KEY`) is set as a Supabase Edge Function secret — it is never exposed to the frontend.

3. Start the dev server:

   ```bash
   npm run dev
   ```

## Database

The schema is managed through Supabase migrations (categories, products, orders, carts) with row level security enabled on every table. Product and category seed data is included.

## Stripe checkout (test mode)

Checkout is handled by a server-side Supabase Edge Function (`stripe-checkout`) that creates a Stripe Checkout Session using your secret key. The browser never sees any secret material.

To enable payments:

1. Create a [Stripe account](https://dashboard.stripe.com/register) and grab your **test mode** secret key from the [API keys page](https://dashboard.stripe.com/apikeys).
2. Set it as an Edge Function secret named `STRIPE_SECRET_KEY`.
3. Deploy the `stripe-checkout` edge function.

Until then, the checkout page will show a clear error explaining that payments are not yet configured.

Useful test cards (test mode only):

| Card | Behavior |
| --- | --- |
| `4242 4242 4242 4242` | Succeeds |
| `4000 0000 0000 9995` | Declined (insufficient funds) |

Use any future expiry date and any 3-digit CVC.

## Project structure

```
src/
  components/   Reusable UI (navbar, cart drawer, product card, search, toasts, states)
  contexts/     Auth + cart state providers
  lib/          Supabase client, data queries, formatting/utilities
  pages/        Home, Products, Product detail, Cart, Checkout, Login, Orders
```
