# AutoOil AZ

Mobile-first web marketplace for the Azerbaijan car market that matches drivers to exact OEM-compatible engine oils, optimal bottle-size combos (e.g., `4L + 1L`), and verified distributors in Baku.

> **Local-first mode:** By default the app runs without external credentials using clearly labeled **synthetic placeholder data** (`src/lib/data/placeholder-data.ts`). Changes made in `/admin` persist to `.local-data/catalog.json`, and order requests save to `.local-data/order_requests.json`. No real vehicle OEM oil specs are fabricated.

## Tech Stack
- **Framework:** Next.js (App Router), React, strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Styling:** Tailwind CSS v4 (mobile-first, Azerbaijani `az` copy)
- **Database:** PostgreSQL via Supabase (`supabase/migrations/` with RLS enabled on every table)
- **Offline Data Scripts:** Python 3 stdlib scripts strictly inside `/scripts/`
- **Tests:** Vitest

## Quick Start (Local)
```powershell
npm.cmd install
npm.cmd run dev
```
Open `http://localhost:3000`.

## Admin Panel (`/admin`)
Maintainers can manage **brands/oils, prices, stock/verified/promoted badges, vehicles, engines, and WhatsApp order requests** at `http://localhost:3000/admin`.
- **Local dev default login:** `admin` / `autooil-local-admin` (only active when `NODE_ENV !== "production"`).
- **Production / custom credentials:** Copy `.env.example` to `.env.local` and set `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET`.
- Customer search and ordering remain 100% guest-accessible (no customer login required).

### Optional environment variables
See `.env.example`:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only, required for `/admin` writes when Supabase is enabled)
- `NEXT_PUBLIC_WHATSAPP_PHONE` (digits only, e.g., `994500000000`)
- `NEXT_PUBLIC_SITE_NAME`
- `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`

## Verification Commands
```powershell
npm.cmd run test
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

## Offline CSV Normalization Script
```powershell
python scripts/normalize_distributor_csv.py scripts/sample_distributor.csv --format json
python scripts/normalize_distributor_csv.py scripts/sample_distributor.csv --format sql
```

## Connecting Supabase Later
1. Create a Supabase project and run `supabase/migrations/20261223000100_initial_schema.sql`.
2. Optionally run `supabase/seed.placeholder.sql` for smoke-testing (replace with verified data before launch).
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local` and restart the dev server.
