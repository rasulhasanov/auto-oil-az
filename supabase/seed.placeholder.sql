-- ⚠️ SYNTHETIC PLACEHOLDER SEED DATA ONLY — NOT VERIFIED OEM SPECIFICATIONS!
-- Do NOT use these demo records in production. Replace with verified distributor
-- and manufacturer manual data before launching publicly.

insert into public.vehicles (id, make, model, year_from, year_to, generation) values
  ('10000000-0000-4000-8000-000000000001', 'Nümunə Marka A', 'Model Şəhər (Demo)', 2018, 2023, 'Gen II'),
  ('10000000-0000-4000-8000-000000000002', 'Nümunə Marka B', 'Model Krossover (Demo)', 2019, 2024, 'Gen III'),
  ('10000000-0000-4000-8000-000000000003', 'Nümunə Marka C', 'Model Sedan (Demo)', 2015, 2020, 'Gen I')
on conflict (id) do nothing;

insert into public.engines (
  id, vehicle_id, label, engine_code, power_hp, fuel_type, has_dpf_gpf, market,
  sae_viscosity, approvals, capacity_liters, oil_filter_pn
) values
  (
    '20000000-0000-4000-8000-000000000001',
    '10000000-0000-4000-8000-000000000001',
    '1.6 Benzin (Nümunə)', 'DEMO-A16', 120, 'petrol', false, 'Global',
    '5W-30', array['DEMO-API-SP', 'DEMO-OEM-A1'], 4.50, 'DEMO-FLT-101'
  ),
  (
    '20000000-0000-4000-8000-000000000002',
    '10000000-0000-4000-8000-000000000001',
    '2.0 Dizel (Nümunə)', 'DEMO-D20-DPF', 150, 'diesel', true, 'EU',
    '5W-30', array['DEMO-ACEA-C3', 'DEMO-OEM-D2'], 5.20, 'DEMO-FLT-202'
  ),
  (
    '20000000-0000-4000-8000-000000000003',
    '10000000-0000-4000-8000-000000000001',
    '2.0 Dizel (Nümunə)', 'DEMO-D20-STD', 140, 'diesel', false, 'EU',
    '5W-40', array['DEMO-ACEA-A3B4'], 5.20, 'DEMO-FLT-203'
  ),
  (
    '20000000-0000-4000-8000-000000000004',
    '10000000-0000-4000-8000-000000000002',
    '2.5 Hibrid (Nümunə)', 'DEMO-H25-US', 208, 'hybrid', false, 'US',
    '0W-20', array['DEMO-ILSAC-GF6'], 4.40, 'DEMO-FLT-301'
  ),
  (
    '20000000-0000-4000-8000-000000000005',
    '10000000-0000-4000-8000-000000000002',
    '2.5 Hibrid (Nümunə)', 'DEMO-H25-EU', 218, 'hybrid', true, 'EU',
    '0W-20', array['DEMO-ACEA-C5'], 4.40, 'DEMO-FLT-302'
  ),
  (
    '20000000-0000-4000-8000-000000000006',
    '10000000-0000-4000-8000-000000000003',
    '2.0 Turbo Benzin (Nümunə)', 'DEMO-T20-184', 184, 'petrol', false, 'EU',
    '5W-30', array['DEMO-OEM-C1'], 5.00, 'DEMO-FLT-401'
  ),
  (
    '20000000-0000-4000-8000-000000000007',
    '10000000-0000-4000-8000-000000000003',
    '2.0 Turbo Benzin (Nümunə)', 'DEMO-T20-245', 245, 'petrol', true, 'EU',
    '0W-40', array['DEMO-OEM-C2'], 5.80, 'DEMO-FLT-402'
  )
on conflict (id) do nothing;

insert into public.oils (
  id, brand, product_name, sae_viscosity, approvals, bottle_size_l, price_azn,
  seller_name, in_stock, is_verified, is_promoted
) values
  ('30000000-0000-4000-8000-000000000001', 'DemoOil Alpha', 'Pro Synt 5W-30 (Nümunə)', '5W-30', array['DEMO-API-SP', 'DEMO-OEM-A1', 'DEMO-ACEA-C3', 'DEMO-OEM-D2'], 4.00, 78.00, 'Bakı Demo Distribyutor 1', true, true, true),
  ('30000000-0000-4000-8000-000000000002', 'DemoOil Alpha', 'Pro Synt 5W-30 (Nümunə)', '5W-30', array['DEMO-API-SP', 'DEMO-OEM-A1', 'DEMO-ACEA-C3', 'DEMO-OEM-D2'], 1.00, 22.00, 'Bakı Demo Distribyutor 1', true, true, true),
  ('30000000-0000-4000-8000-000000000003', 'DemoOil Alpha', 'Pro Synt 5W-30 (Nümunə)', '5W-30', array['DEMO-API-SP', 'DEMO-OEM-A1', 'DEMO-ACEA-C3', 'DEMO-OEM-D2'], 5.00, 96.00, 'Bakı Demo Distribyutor 1', true, true, true),
  ('30000000-0000-4000-8000-000000000004', 'DemoOil Beta', 'City Eco 5W-30 (Nümunə)', '5W-30', array['DEMO-API-SP', 'DEMO-OEM-A1'], 4.00, 64.00, 'Xəzər Demo Yağ Evi', true, true, false),
  ('30000000-0000-4000-8000-000000000005', 'DemoOil Beta', 'City Eco 5W-30 (Nümunə)', '5W-30', array['DEMO-API-SP', 'DEMO-OEM-A1'], 1.00, 18.00, 'Xəzər Demo Yağ Evi', true, true, false),
  ('30000000-0000-4000-8000-000000000006', 'DemoOil Gamma', 'LowSAPS DPF 5W-30 (Nümunə)', '5W-30', array['DEMO-ACEA-C3', 'DEMO-OEM-D2'], 5.00, 89.00, 'Abşeron Demo Təchizat', true, false, false),
  ('30000000-0000-4000-8000-000000000007', 'DemoOil Gamma', 'LowSAPS DPF 5W-30 (Nümunə)', '5W-30', array['DEMO-ACEA-C3', 'DEMO-OEM-D2'], 1.00, 20.00, 'Abşeron Demo Təchizat', true, false, false),
  ('30000000-0000-4000-8000-000000000008', 'DemoOil Gamma', 'Classic FullSAPS 5W-40 (Nümunə)', '5W-40', array['DEMO-ACEA-A3B4'], 4.00, 58.00, 'Xəzər Demo Yağ Evi', true, true, false),
  ('30000000-0000-4000-8000-000000000009', 'DemoOil Gamma', 'Classic FullSAPS 5W-40 (Nümunə)', '5W-40', array['DEMO-ACEA-A3B4'], 1.00, 16.00, 'Xəzər Demo Yağ Evi', true, true, false),
  ('30000000-0000-4000-8000-000000000010', 'DemoOil Delta', 'Hybrid Zero 0W-20 (Nümunə)', '0W-20', array['DEMO-ILSAC-GF6', 'DEMO-ACEA-C5'], 4.00, 82.00, 'Bakı Demo Distribyutor 1', true, true, true),
  ('30000000-0000-4000-8000-000000000011', 'DemoOil Delta', 'Hybrid Zero 0W-20 (Nümunə)', '0W-20', array['DEMO-ILSAC-GF6', 'DEMO-ACEA-C5'], 1.00, 23.00, 'Bakı Demo Distribyutor 1', true, true, true),
  ('30000000-0000-4000-8000-000000000012', 'DemoOil Epsilon', 'Turbo C1 5W-30 (Nümunə)', '5W-30', array['DEMO-OEM-C1'], 5.00, 105.00, 'Bakı Demo Distribyutor 1', true, true, false),
  ('30000000-0000-4000-8000-000000000013', 'DemoOil Epsilon', 'Turbo Sport 0W-40 (Nümunə)', '0W-40', array['DEMO-OEM-C2'], 5.00, 118.00, 'Abşeron Demo Təchizat', true, true, false),
  ('30000000-0000-4000-8000-000000000014', 'DemoOil Epsilon', 'Turbo Sport 0W-40 (Nümunə)', '0W-40', array['DEMO-OEM-C2'], 1.00, 26.00, 'Abşeron Demo Təchizat', true, true, false),
  -- Intentionally incompatible SKU (same 5W-30 viscosity, missing DEMO-OEM-A1 / DEMO-ACEA-C3)
  ('30000000-0000-4000-8000-000000000015', 'DemoOil Mismatch', 'Generic Only 5W-30 (Uyğun deyil testi)', '5W-30', array['DEMO-API-ONLY'], 5.00, 42.00, 'Uyğunsuz Test Satıcı', true, false, true)
on conflict (id) do nothing;
