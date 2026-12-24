import type { FuelType, MarketRegion, OrderMode, OrderStatus } from "./database";

export type DataSourceMode = "supabase" | "local-placeholder";

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year_from: number;
  year_to: number;
  generation: string;
}

export interface Engine {
  id: string;
  vehicle_id: string;
  label: string;
  engine_code: string;
  power_hp: number | null;
  fuel_type: FuelType;
  has_dpf_gpf: boolean | null;
  market: MarketRegion;
  sae_viscosity: string;
  approvals: string[];
  capacity_liters: number;
  oil_filter_pn: string | null;
}

export interface Oil {
  id: string;
  brand: string;
  product_name: string;
  sae_viscosity: string;
  approvals: string[];
  bottle_size_l: number;
  price_azn: number;
  seller_name: string;
  in_stock: boolean;
  is_verified: boolean;
  is_promoted: boolean;
}

export interface BottleComboItem {
  oilId: string;
  bottleSizeL: number;
  count: number;
  unitPriceAzn: number;
  subtotalAzn: number;
}

export interface BottleCombo {
  items: BottleComboItem[];
  totalLiters: number;
  totalPriceAzn: number;
  totalBottles: number;
  excessLiters: number;
  summary: string;
  primaryOilId: string;
}

export interface CompatibleOilOffer {
  offerKey: string;
  brand: string;
  productName: string;
  saeViscosity: string;
  approvals: string[];
  sellerName: string;
  inStock: boolean;
  isVerified: boolean;
  isPromoted: boolean;
  combo: BottleCombo;
}

export interface OrderRequestInput {
  engine_id: string;
  oil_id: string;
  quantity_summary: string;
  customer_phone: string;
  mode: OrderMode;
}

export interface OrderRequestRecord extends OrderRequestInput {
  id: string;
  status: OrderStatus;
  created_at: string;
}

export interface CatalogData {
  source: DataSourceMode;
  vehicles: Vehicle[];
  engines: Engine[];
  oils: Oil[];
}

export interface LookupResult {
  source: DataSourceMode;
  vehicle: Vehicle;
  engine: Engine;
  offers: CompatibleOilOffer[];
}
