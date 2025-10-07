
# Stripe Verification Starter (Next.js on Vercel)

A plug‑and‑play verification site that:
- Runs **Stripe Identity** to verify a government ID
- Runs **Stripe Checkout** to charge a **$5 non‑refundable** verification fee and **save a card** for off‑session billing
- Receives **Stripe webhooks** to mark the user verified
- Calls your **Base44** app to flip `verified=true` and store Stripe IDs

## Quick Start

1. **Install**
```bash
npm install
```
2. **Environment**
```bash
cp .env.example .env.local
# Fill keys: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, BASE44_API_URL, BASE44_INTERNAL_SECRET, PUBLIC_BASE_URL
```
3. **Run locally**
```bash
npm run dev
```
4. **Stripe CLI for webhooks**
```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```
5. **Deploy (Vercel)**
- Add the same env vars in Vercel Project Settings
- Point a subdomain (e.g., verify.yourdomain.com) to the Vercel project

## Pages
- `/` → verification form (TOS checkbox)
- `/done-id` → auto-creates $5 Checkout session
- `/done-checkout` → success page

## API
- `POST /api/identity/start`
- `POST /api/checkout/start`
- `POST /api/stripe/webhook`
- `POST /api/internal/update-base44` (placeholder)

Replace the mock in-memory DB with your real DB. Secure your Base44 endpoint with a shared secret.
