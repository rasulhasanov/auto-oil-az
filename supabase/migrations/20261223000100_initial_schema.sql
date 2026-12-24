-- AutoOil AZ Initial Schema
-- Strict Row Level Security (RLS) enabled on every table.
-- Layer A (Identification): vehicles -> engines
-- Layer B (Lubricant Matching): engines <-> oils via engine_oil_matches view

create extension if not exists pgcrypto;

-- 1. Vehicles
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  make text not null,
  model text not null,
  year_from integer not null,
  year_to integer not null,
  generation text not null,
  created_at timestamptz not null default now(),
  constraint vehicles_year_range_check check (year_to >= year_from)
);

-- 2. Engines (Layer A -> Layer B bridge)
create table if not exists public.engines (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  label text not null,
  engine_code text not null,
  power_hp integer,
  fuel_type text not null check (fuel_type in ('petrol', 'diesel', 'hybrid', 'lpg')),
  has_dpf_gpf boolean,
  market text not null check (market in ('US', 'EU', 'Korea', 'Japan', 'China', 'Global')),
  sae_viscosity text not null,
  approvals text[] not null default '{}',
  capacity_liters numeric(4,2) not null check (capacity_liters > 0),
  oil_filter_pn text,
  created_at timestamptz not null default now()
);

-- 3. Oils catalog (distributor SKUs)
create table if not exists public.oils (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  product_name text not null,
  sae_viscosity text not null,
  approvals text[] not null default '{}',
  bottle_size_l numeric(4,2) not null check (bottle_size_l > 0),
  price_azn numeric(10,2) not null check (price_azn >= 0),
  seller_name text not null,
  in_stock boolean not null default true,
  is_verified boolean not null default false,
  is_promoted boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Order requests (Phase 1 WhatsApp checkout intent)
create table if not exists public.order_requests (
  id uuid primary key default gen_random_uuid(),
  engine_id uuid not null references public.engines(id) on delete restrict,
  oil_id uuid not null references public.oils(id) on delete restrict,
  quantity_summary text not null,
  customer_phone text not null,
  mode text not null check (mode in ('delivery', 'shop_booking')),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- Indexes for fast lookup and strict approval matching
create index if not exists idx_vehicles_make_model on public.vehicles (make, model);
create index if not exists idx_engines_vehicle_id on public.engines (vehicle_id);
create index if not exists idx_engines_code_upper on public.engines (upper(engine_code));
create index if not exists idx_engines_sae_upper on public.engines (upper(sae_viscosity));
create index if not exists idx_oils_sae_upper on public.oils (upper(sae_viscosity));
create index if not exists idx_oils_approvals_gin on public.oils using gin (approvals);
create index if not exists idx_order_requests_created_at on public.order_requests (created_at desc);

-- 5. Strict compatibility view (security_invoker preserves caller RLS)
create or replace view public.engine_oil_matches
with (security_invoker = true) as
select
  e.id as engine_id,
  o.id as oil_id,
  e.sae_viscosity,
  e.capacity_liters,
  o.brand,
  o.product_name,
  o.bottle_size_l,
  o.price_azn,
  o.seller_name,
  o.in_stock,
  o.is_verified,
  o.is_promoted,
  ceil(e.capacity_liters / o.bottle_size_l)::integer as recommended_bottle_count,
  (ceil(e.capacity_liters / o.bottle_size_l)::integer::text || ' × ' || trim(trailing '.' from trim(trailing '0' from o.bottle_size_l::text)) || 'L') as recommended_combo_label
from public.engines e
join public.oils o
  on upper(trim(o.sae_viscosity)) = upper(trim(e.sae_viscosity))
  and o.approvals @> e.approvals;

-- Row Level Security (mandatory on all tables)
alter table public.vehicles enable row level security;
alter table public.engines enable row level security;
alter table public.oils enable row level security;
alter table public.order_requests enable row level security;

-- Public read-only catalog policies
create policy "vehicles_public_select"
  on public.vehicles
  for select
  to anon, authenticated
  using (true);

create policy "engines_public_select"
  on public.engines
  for select
  to anon, authenticated
  using (true);

create policy "oils_public_select"
  on public.oils
  for select
  to anon, authenticated
  using (true);

-- Public INSERT-only policy for order requests (no public SELECT/UPDATE/DELETE)
create policy "order_requests_public_insert"
  on public.order_requests
  for insert
  to anon, authenticated
  with check (
    mode in ('delivery', 'shop_booking')
    and length(trim(customer_phone)) >= 7
    and length(trim(quantity_summary)) > 0
  );

-- Explicit grants for view read access
grant select on public.engine_oil_matches to anon, authenticated;
