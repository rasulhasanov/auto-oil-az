# AutoOil AZ — Project Blueprint & Agent Instructions

## 1. Overview
A mobile-first web marketplace for the Azerbaijan car market that matches drivers to **exact OEM-compatible engine oils** (with bottle-size combos and verified local distributors in Baku).

- **Phase 1 Wedge:** Engine oil only (high-frequency consumable, simpler catalog than full auto parts).
- **Roles:** Technical build (Next.js/Supabase/data) + Baku operations (oil importer partnerships and local *yağdəyişmə* shops).
- **Value Prop:** Counterfeit-protection trust (verified authorized distributors), multi-brand comparison in AZN, and exact bottle quantity (e.g., `4L + 1L` instead of guessing).

## 2. Tech Stack & Language Rules (Strict)
- **Primary language:** TypeScript (strict mode) in a single **Next.js (App Router)** + **Tailwind CSS** repository.
- **Database & Auth:** **PostgreSQL via Supabase** (`supabase/migrations/` in SQL). Always enable **Row Level Security (RLS)** on every table.
- **Runtime boundary:** Do **NOT** create a separate Python backend (no FastAPI, Django, or Flask). All API routes, server actions, and matching logic live in Next.js TypeScript + Postgres SQL.
- **Offline scripts only:** Python is allowed strictly inside `/scripts/` for one-off data cleaning and SKU import scripts (e.g., normalizing distributor CSV/Excel sheets before loading into Postgres).
- **UI language:** Design copy for **Azerbaijani** first (`az`), keeping strings easy to extend to `ru` and `en` later.

## 3. Core User Flow (Low Friction)
1. **No login required to search.**
2. **Primary selector (4 taps):** `Make → Model → Year / Generation → Engine & Fuel`
3. **Conditional fields (hidden unless that vehicle splits into multiple oil specs):**
   - `has_dpf_gpf` (Yes / No / Not sure) — separates full-SAPS from low-SAPS (`ACEA C*`) oils
   - `market` (US / EU / Korea / Japan / China) — handles regional manual differences
   - `engine_code` or `power_hp` — only for ambiguous trims
4. **Secondary shortcuts:**
   - Optional **VIN** lookup tab (later phase; fallback to manual picker)
   - Optional **Pro / *Usta* Engine Code** tab (direct lookup by code prefix)
5. **Results page:**
   - Hard-filter strictly by **exact compatibility** (SAE viscosity + required API/ACEA/OEM approvals). Never display incompatible oils.
   - Show **Verified Distributor** badge, **calculated bottle combo** (e.g., `4L + 1L` to meet sump capacity), **price in AZN**, and clearly labeled **Promoted** badge if sponsored.
6. **MVP Checkout (Phase 1):**
   - Save order intent to `order_requests` and open a pre-filled **WhatsApp click-to-chat** message (car, engine, oil SKU, liter combo, delivery vs. shop booking). No payment gateway yet.

## 4. Two-Layer Data Architecture
Never assume a single VIN site gives oil specs. Keep two distinct layers:
- **Layer A (Identification):** `VIN` or `Make/Model/Year/Engine` → exact `engine_id` (future: NHTSA vPIC for US imports, Vincario/TecDoc for global). PartSouq is for *manual research/filter P/N spot checks only*—never scrape it in production.
- **Layer B (Lubricant Matching):** `engine_id` → required `sae_viscosity`, `approvals`, `capacity_liters`, and matching `oil_filter_pn`.
- **Important rule for AI agents:** Do **NOT** invent or hallucinate vehicle oil specs or OEM approvals from memory when seeding data. Use placeholder/sample structure or verified rows provided by the user.

## 5. Initial Supabase Schema (`supabase/migrations/`)
Start with lean tables (with RLS enabled on all):

- `vehicles`: `id`, `make`, `model`, `year_from`, `year_to`, `generation`
- `engines`: `id`, `vehicle_id`, `label`, `engine_code`, `power_hp`, `fuel_type`, `has_dpf_gpf`, `market`, `sae_viscosity`, `approvals` (text[]), `capacity_liters`, `oil_filter_pn`
- `oils`: `id`, `brand`, `product_name`, `sae_viscosity`, `approvals` (text[]), `bottle_size_l`, `price_azn`, `seller_name`, `in_stock`, `is_verified`, `is_promoted`
- `engine_oil_matches` (SQL view with `security_invoker = true`): strictly pairs compatible `engine_id` ↔ `oil_id` and computes baseline bottle count/label
- `order_requests`: `id`, `engine_id`, `oil_id`, `quantity_summary`, `customer_phone`, `mode` (`delivery` | `shop_booking`), `status`, `created_at`

**Baseline RLS Policies:**
- `vehicles`, `engines`, `oils`: public `SELECT` only (read-only for anon).
- `order_requests`: public `INSERT` only; no public `SELECT`/`UPDATE`/`DELETE`.

## 6. Monetization & Trust Rules
- Strict technical filtering **first**, commercial ranking **second**.
- Clearly label any sponsored placement among compatible matches.
- Start with **commission / pay-per-order** with 3–5 verified Baku distributors (no upfront listing fee during cold start).

## 7. Phased Build Plan
- **Phase 1 (Repo & DB):** Scaffold Next.js (TypeScript, App Router, Tailwind), connect Supabase, create migrations + RLS, add `/scripts/` folder.
- **Phase 2 (Lookup MVP):** Build cascading `Make → Model → Year → Engine` picker (with conditional DPF/market step) and compatible results cards with bottle-combo calculation.
- **Phase 3 (WhatsApp Ordering):** Add `order_requests` submission + pre-filled WhatsApp message link. Deploy test preview.
- **Phase 4 (Post-Validation):** Admin dashboard for distributors to update stock/prices, matching oil/air/cabin filters, optional VIN lookup API, customer accounts & oil-change reminders, local payments, and commercial hosting.

## 8. Working Conventions for AI Coding Agents
1. **One feature per commit**—keep changes small, modular, and easy to review.
2. Always run typecheck/lint/build after edits and fix errors before finishing.
3. Keep database queries strongly typed (generate Supabase TS types).
4. Never hardcode secrets; use `.env.local` and document required keys in `.env.example`.
