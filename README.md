# The Forge Beach Hangout — registration platform

Next.js (App Router, strict TypeScript) + Supabase. Release 1: landing page, General & VIP registration,
OPay transfer instructions, receipt upload, private status page.

## Setup
1. Supabase: SQL Editor → paste `supabase/setup.sql` → Run.
2. Hosting environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Project Settings → API)
   - `SUPABASE_SERVICE_ROLE_KEY` (secret — server only)
   - `NEXT_PUBLIC_SITE_URL` (the live address)
3. `npm install && npm run build`

## Payment rules
Receipts never confirm payment. Only an organiser (Admin role) confirms, via `confirm_payment()`,
which locks the registration, allocates a balanced random group (General only) and issues exactly one ticket.
