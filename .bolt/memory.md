# Project memory

## Product intent & audience

- NovaCart — modern responsive eCommerce site (React + TypeScript + Vite + Tailwind).
- Consumers shopping online; needs full shopping flow: browse → filter → detail → cart → checkout.

## Brand personality & voice

- Premium, clean, modern shopping experience; friendly, helpful UI copy.

## Visual design & UX direction

- Dark navy + white theme with purple accents.
- Responsive across desktop/tablet/mobile.
- Navbar: logo, live search, login, cart (slide-out mini cart drawer).
- Landing: dark navy hero, category tiles, featured products, latest arrivals.
- Shop page: search, category filters, price slider, sorting.
- Product detail: quantity picker, related product suggestions.
- Emphasis on loading states, error messages, and empty states everywhere.

## Decisions, constraints & rationale

- Supabase used for database, auth (email/password), and a server-side Stripe Edge Function for checkout.
- Cart persisted per signed-in user in DB (survives refresh / device switch); browsing works unauthenticated, sign-in required to add to cart or check out.
- Cart totals: subtotal + shipping + tax, computed live.
- 6 categories, 12 realistic sample products seeded; products linked to categories.
- Order history page exists with payment-success confirmation banner.
- Stripe not yet connected: checkout shows clear "not configured yet" message; secret key lives only server-side, never in frontend. User asked to provide a test-mode secret key to finish wiring.
- Icons via lucide-react; modules imported via `@/` alias (per `.bolt/prompt` instructions).
- Reusable components; pages/components/utilities separated into folders.
- README includes setup instructions and example env file; no invented API keys/credentials. No secrets stored in memory.

## Open questions & assumptions

- Awaiting user's Stripe test-mode secret key to complete payment wiring.
- Assumption: guest checkout not required (cart/checkout gated behind auth) — unconfirmed.