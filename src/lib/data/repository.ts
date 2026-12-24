import { randomUUID } from "crypto";
import { mkdir, readFile, rm, writeFile } from "fs/promises";
import path from "path";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/env";
import { normalizeApproval, normalizeViscosity } from "@/lib/matching/compatibility";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Database, OrderStatus } from "@/types/database";
import type {
  CatalogData,
  DataSourceMode,
  Engine,
  Oil,
  OrderRequestInput,
  OrderRequestRecord,
  Vehicle,
} from "@/types/domain";
import {
  PLACEHOLDER_ENGINES,
  PLACEHOLDER_OILS,
  PLACEHOLDER_VEHICLES,
} from "./placeholder-data";

const LOCAL_DATA_DIR = path.join(process.cwd(), ".local-data");
const LOCAL_ORDERS_FILE = path.join(LOCAL_DATA_DIR, "order_requests.json");
const LOCAL_CATALOG_FILE = path.join(LOCAL_DATA_DIR, "catalog.json");
const STARTER_CATALOG_FILE = path.join(process.cwd(), "data", "starter-catalog.json");

interface LocalCatalogPayload {
  vehicles: Vehicle[];
  engines: Engine[];
  oils: Oil[];
}

function getDefaultCatalogCopy(): LocalCatalogPayload {
  return {
    vehicles: PLACEHOLDER_VEHICLES.map((v) => ({ ...v })),
    engines: PLACEHOLDER_ENGINES.map((e) => ({ ...e, approvals: [...e.approvals] })),
    oils: PLACEHOLDER_OILS.map((o) => ({ ...o, approvals: [...o.approvals] })),
  };
}

async function readCatalogFile(filePath: string): Promise<LocalCatalogPayload | null> {
  try {
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalCatalogPayload>;
    if (
      Array.isArray(parsed.vehicles) &&
      Array.isArray(parsed.engines) &&
      Array.isArray(parsed.oils)
    ) {
      return {
        vehicles: parsed.vehicles,
        engines: parsed.engines,
        oils: parsed.oils,
      };
    }
    return null;
  } catch {
    return null;
  }
}

async function readLocalCatalog(): Promise<LocalCatalogPayload> {
  return (
    (await readCatalogFile(LOCAL_CATALOG_FILE)) ??
    (await readCatalogFile(STARTER_CATALOG_FILE)) ??
    getDefaultCatalogCopy()
  );
}

async function writeLocalCatalog(payload: LocalCatalogPayload): Promise<void> {
  await mkdir(LOCAL_DATA_DIR, { recursive: true });
  await writeFile(LOCAL_CATALOG_FILE, JSON.stringify(payload, null, 2), "utf8");
}

function normalizeApprovalsList(approvals: string[]): string[] {
  return Array.from(
    new Set(approvals.map(normalizeApproval).filter((a) => a.length > 0)),
  );
}

function getAdminWriteMode():
  | { mode: "supabase"; client: SupabaseClient<Database> }
  | { mode: "local" } {
  if (isSupabaseConfigured()) {
    const client = createSupabaseAdminClient();
    if (!client) {
      throw new Error(
        "SUPABASE_SERVICE_ROLE_KEY is required for admin writes when Supabase is enabled.",
      );
    }
    return { mode: "supabase", client };
  }
  return { mode: "local" };
}

export async function getCatalog(): Promise<CatalogData> {
  const supabase = createSupabaseServerClient();
  if (!supabase) {
    const local = await readLocalCatalog();
    return {
      source: "local-placeholder",
      ...local,
    };
  }

  const [vehiclesRes, enginesRes, oilsRes] = await Promise.all([
    supabase
      .from("vehicles")
      .select("id, make, model, year_from, year_to, generation")
      .order("make", { ascending: true }),
    supabase
      .from("engines")
      .select(
        "id, vehicle_id, label, engine_code, power_hp, fuel_type, has_dpf_gpf, market, sae_viscosity, approvals, capacity_liters, oil_filter_pn",
      ),
    supabase
      .from("oils")
      .select(
        "id, brand, product_name, sae_viscosity, approvals, bottle_size_l, price_azn, seller_name, in_stock, is_verified, is_promoted",
      ),
  ]);

  if (vehiclesRes.error || enginesRes.error || oilsRes.error) {
    throw new Error(
      vehiclesRes.error?.message ??
        enginesRes.error?.message ??
        oilsRes.error?.message ??
        "Failed to load catalog from Supabase",
    );
  }

  const vehicles: Vehicle[] = vehiclesRes.data ?? [];
  const engines: Engine[] = (enginesRes.data ?? []).map((row) => ({
    ...row,
    capacity_liters: Number(row.capacity_liters),
  }));
  const oils: Oil[] = (oilsRes.data ?? []).map((row) => ({
    ...row,
    bottle_size_l: Number(row.bottle_size_l),
    price_azn: Number(row.price_azn),
  }));

  return {
    source: "supabase",
    vehicles,
    engines,
    oils,
  };
}

export async function searchEnginesByCode(prefix: string): Promise<{
  source: DataSourceMode;
  matches: Array<{ engine: Engine; vehicle: Vehicle }>;
}> {
  const catalog = await getCatalog();
  const normalized = prefix.trim().toUpperCase();
  if (!normalized) {
    return { source: catalog.source, matches: [] };
  }

  const vehicleMap = new Map(catalog.vehicles.map((v) => [v.id, v]));
  const matches: Array<{ engine: Engine; vehicle: Vehicle }> = [];

  for (const engine of catalog.engines) {
    if (engine.engine_code.toUpperCase().startsWith(normalized)) {
      const vehicle = vehicleMap.get(engine.vehicle_id);
      if (vehicle) {
        matches.push({ engine, vehicle });
      }
    }
  }

  return { source: catalog.source, matches };
}

async function readLocalOrders(): Promise<OrderRequestRecord[]> {
  try {
    const raw = await readFile(LOCAL_ORDERS_FILE, "utf8");
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OrderRequestRecord[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalOrders(orders: OrderRequestRecord[]): Promise<void> {
  await mkdir(LOCAL_DATA_DIR, { recursive: true });
  await writeFile(LOCAL_ORDERS_FILE, JSON.stringify(orders, null, 2), "utf8");
}

export async function createOrderRequest(
  input: OrderRequestInput,
): Promise<{ record: OrderRequestRecord; source: DataSourceMode }> {
  const supabase = createSupabaseServerClient();

  if (supabase) {
    // Public RLS allows INSERT only (no public SELECT), so generate the ID client-side.
    const id = randomUUID();
    const createdAt = new Date().toISOString();

    const { error } = await supabase.from("order_requests").insert({
      id,
      engine_id: input.engine_id,
      oil_id: input.oil_id,
      quantity_summary: input.quantity_summary,
      customer_phone: input.customer_phone,
      mode: input.mode,
      status: "pending",
      created_at: createdAt,
    });

    if (error) {
      throw new Error(`Supabase order insert failed: ${error.message}`);
    }

    return {
      source: "supabase",
      record: {
        id,
        ...input,
        status: "pending",
        created_at: createdAt,
      },
    };
  }

  const record: OrderRequestRecord = {
    id: randomUUID(),
    ...input,
    status: "pending",
    created_at: new Date().toISOString(),
  };

  const existing = await readLocalOrders();
  existing.push(record);
  await writeLocalOrders(existing);

  return {
    source: "local-placeholder",
    record,
  };
}

// =============================================================================
// Admin CRUD Operations (local JSON by default, Supabase service_role if set)
// =============================================================================

export class AdminConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdminConflictError";
  }
}

export async function createVehicle(input: Omit<Vehicle, "id">): Promise<Vehicle> {
  const writer = getAdminWriteMode();
  if (writer.mode === "supabase") {
    const { data, error } = await writer.client
      .from("vehicles")
      .insert(input)
      .select("id, make, model, year_from, year_to, generation")
      .single();
    if (error || !data) {
      throw new Error(error?.message ?? "Failed to create vehicle");
    }
    return data;
  }

  const catalog = await readLocalCatalog();
  const vehicle: Vehicle = {
    id: randomUUID(),
    ...input,
  };
  catalog.vehicles.push(vehicle);
  await writeLocalCatalog(catalog);
  return vehicle;
}

export async function updateVehicle(
  id: string,
  input: Partial<Omit<Vehicle, "id">>,
): Promise<Vehicle | null> {
  const writer = getAdminWriteMode();
  if (writer.mode === "supabase") {
    const { data, error } = await writer.client
      .from("vehicles")
      .update(input)
      .eq("id", id)
      .select("id, make, model, year_from, year_to, generation")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ?? null;
  }

  const catalog = await readLocalCatalog();
  const index = catalog.vehicles.findIndex((v) => v.id === id);
  if (index === -1) return null;
  const current = catalog.vehicles[index]!;
  const updated: Vehicle = { ...current, ...input };
  catalog.vehicles[index] = updated;
  await writeLocalCatalog(catalog);
  return updated;
}

export async function deleteVehicle(id: string): Promise<boolean> {
  const writer = getAdminWriteMode();
  if (writer.mode === "supabase") {
    const { data, error } = await writer.client
      .from("vehicles")
      .delete()
      .eq("id", id)
      .select("id");
    if (error) {
      if (error.code === "23503") {
        throw new AdminConflictError(
          "Bu avtomobilin mühərriklərinə bağlı sifarişlər olduğu üçün silinə bilməz.",
        );
      }
      throw new Error(error.message);
    }
    return (data?.length ?? 0) > 0;
  }

  const catalog = await readLocalCatalog();
  const exists = catalog.vehicles.some((v) => v.id === id);
  if (!exists) return false;

  const childEngineIds = new Set(
    catalog.engines.filter((e) => e.vehicle_id === id).map((e) => e.id),
  );
  const orders = await readLocalOrders();
  if (orders.some((o) => childEngineIds.has(o.engine_id))) {
    throw new AdminConflictError(
      "Bu avtomobilin mühərriklərinə bağlı sifarişlər olduğu üçün silinə bilməz.",
    );
  }

  catalog.vehicles = catalog.vehicles.filter((v) => v.id !== id);
  catalog.engines = catalog.engines.filter((e) => e.vehicle_id !== id);
  await writeLocalCatalog(catalog);
  return true;
}

export async function createEngine(input: Omit<Engine, "id">): Promise<Engine> {
  const normalized: Omit<Engine, "id"> = {
    ...input,
    sae_viscosity: normalizeViscosity(input.sae_viscosity),
    approvals: normalizeApprovalsList(input.approvals),
  };

  const writer = getAdminWriteMode();
  if (writer.mode === "supabase") {
    const { data, error } = await writer.client
      .from("engines")
      .insert(normalized)
      .select(
        "id, vehicle_id, label, engine_code, power_hp, fuel_type, has_dpf_gpf, market, sae_viscosity, approvals, capacity_liters, oil_filter_pn",
      )
      .single();
    if (error || !data) throw new Error(error?.message ?? "Failed to create engine");
    return { ...data, capacity_liters: Number(data.capacity_liters) };
  }

  const catalog = await readLocalCatalog();
  if (!catalog.vehicles.some((v) => v.id === normalized.vehicle_id)) {
    throw new Error("Seçilmiş avtomobil tapılmadı.");
  }
  const engine: Engine = { id: randomUUID(), ...normalized };
  catalog.engines.push(engine);
  await writeLocalCatalog(catalog);
  return engine;
}

export async function updateEngine(
  id: string,
  input: Partial<Omit<Engine, "id">>,
): Promise<Engine | null> {
  const normalized: Partial<Omit<Engine, "id">> = {
    ...input,
    ...(input.sae_viscosity !== undefined
      ? { sae_viscosity: normalizeViscosity(input.sae_viscosity) }
      : {}),
    ...(input.approvals !== undefined
      ? { approvals: normalizeApprovalsList(input.approvals) }
      : {}),
  };

  const writer = getAdminWriteMode();
  if (writer.mode === "supabase") {
    const { data, error } = await writer.client
      .from("engines")
      .update(normalized)
      .eq("id", id)
      .select(
        "id, vehicle_id, label, engine_code, power_hp, fuel_type, has_dpf_gpf, market, sae_viscosity, approvals, capacity_liters, oil_filter_pn",
      )
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? { ...data, capacity_liters: Number(data.capacity_liters) } : null;
  }

  const catalog = await readLocalCatalog();
  const index = catalog.engines.findIndex((e) => e.id === id);
  if (index === -1) return null;
  const current = catalog.engines[index]!;
  if (
    normalized.vehicle_id !== undefined &&
    !catalog.vehicles.some((v) => v.id === normalized.vehicle_id)
  ) {
    throw new Error("Seçilmiş avtomobil tapılmadı.");
  }
  const updated: Engine = { ...current, ...normalized };
  catalog.engines[index] = updated;
  await writeLocalCatalog(catalog);
  return updated;
}

export async function deleteEngine(id: string): Promise<boolean> {
  const writer = getAdminWriteMode();
  if (writer.mode === "supabase") {
    const { data, error } = await writer.client
      .from("engines")
      .delete()
      .eq("id", id)
      .select("id");
    if (error) {
      if (error.code === "23503") {
        throw new AdminConflictError(
          "Bu mühərrikə bağlı sifarişlər olduğu üçün silinə bilməz.",
        );
      }
      throw new Error(error.message);
    }
    return (data?.length ?? 0) > 0;
  }

  const catalog = await readLocalCatalog();
  if (!catalog.engines.some((e) => e.id === id)) return false;

  const orders = await readLocalOrders();
  if (orders.some((o) => o.engine_id === id)) {
    throw new AdminConflictError(
      "Bu mühərrikə bağlı sifarişlər olduğu üçün silinə bilməz.",
    );
  }

  catalog.engines = catalog.engines.filter((e) => e.id !== id);
  await writeLocalCatalog(catalog);
  return true;
}

export async function createOil(input: Omit<Oil, "id">): Promise<Oil> {
  const normalized: Omit<Oil, "id"> = {
    ...input,
    sae_viscosity: normalizeViscosity(input.sae_viscosity),
    approvals: normalizeApprovalsList(input.approvals),
  };

  const writer = getAdminWriteMode();
  if (writer.mode === "supabase") {
    const { data, error } = await writer.client
      .from("oils")
      .insert(normalized)
      .select(
        "id, brand, product_name, sae_viscosity, approvals, bottle_size_l, price_azn, seller_name, in_stock, is_verified, is_promoted",
      )
      .single();
    if (error || !data) throw new Error(error?.message ?? "Failed to create oil");
    return {
      ...data,
      bottle_size_l: Number(data.bottle_size_l),
      price_azn: Number(data.price_azn),
    };
  }

  const catalog = await readLocalCatalog();
  const oil: Oil = { id: randomUUID(), ...normalized };
  catalog.oils.push(oil);
  await writeLocalCatalog(catalog);
  return oil;
}

export async function updateOil(
  id: string,
  input: Partial<Omit<Oil, "id">>,
): Promise<Oil | null> {
  const normalized: Partial<Omit<Oil, "id">> = {
    ...input,
    ...(input.sae_viscosity !== undefined
      ? { sae_viscosity: normalizeViscosity(input.sae_viscosity) }
      : {}),
    ...(input.approvals !== undefined
      ? { approvals: normalizeApprovalsList(input.approvals) }
      : {}),
  };

  const writer = getAdminWriteMode();
  if (writer.mode === "supabase") {
    const { data, error } = await writer.client
      .from("oils")
      .update(normalized)
      .eq("id", id)
      .select(
        "id, brand, product_name, sae_viscosity, approvals, bottle_size_l, price_azn, seller_name, in_stock, is_verified, is_promoted",
      )
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data
      ? {
          ...data,
          bottle_size_l: Number(data.bottle_size_l),
          price_azn: Number(data.price_azn),
        }
      : null;
  }

  const catalog = await readLocalCatalog();
  const index = catalog.oils.findIndex((o) => o.id === id);
  if (index === -1) return null;
  const current = catalog.oils[index]!;
  const updated: Oil = { ...current, ...normalized };
  catalog.oils[index] = updated;
  await writeLocalCatalog(catalog);
  return updated;
}

export async function deleteOil(id: string): Promise<boolean> {
  const writer = getAdminWriteMode();
  if (writer.mode === "supabase") {
    const { data, error } = await writer.client
      .from("oils")
      .delete()
      .eq("id", id)
      .select("id");
    if (error) {
      if (error.code === "23503") {
        throw new AdminConflictError(
          "Bu yağa bağlı sifarişlər olduğu üçün silinə bilməz.",
        );
      }
      throw new Error(error.message);
    }
    return (data?.length ?? 0) > 0;
  }

  const catalog = await readLocalCatalog();
  if (!catalog.oils.some((o) => o.id === id)) return false;

  const orders = await readLocalOrders();
  if (orders.some((o) => o.oil_id === id)) {
    throw new AdminConflictError(
      "Bu yağa bağlı sifarişlər olduğu üçün silinə bilməz.",
    );
  }

  catalog.oils = catalog.oils.filter((o) => o.id !== id);
  await writeLocalCatalog(catalog);
  return true;
}

export async function listOrderRequests(): Promise<OrderRequestRecord[]> {
  const writer = getAdminWriteMode();
  if (writer.mode === "supabase") {
    const { data, error } = await writer.client
      .from("order_requests")
      .select(
        "id, engine_id, oil_id, quantity_summary, customer_phone, mode, status, created_at",
      )
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  }

  const orders = await readLocalOrders();
  return orders.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

export async function updateOrderRequestStatus(
  id: string,
  status: OrderStatus,
): Promise<OrderRequestRecord | null> {
  const writer = getAdminWriteMode();
  if (writer.mode === "supabase") {
    const { data, error } = await writer.client
      .from("order_requests")
      .update({ status })
      .eq("id", id)
      .select(
        "id, engine_id, oil_id, quantity_summary, customer_phone, mode, status, created_at",
      )
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ?? null;
  }

  const orders = await readLocalOrders();
  const index = orders.findIndex((o) => o.id === id);
  if (index === -1) return null;
  const updated: OrderRequestRecord = { ...orders[index]!, status };
  orders[index] = updated;
  await writeLocalOrders(orders);
  return updated;
}

export async function resetLocalCatalog(): Promise<void> {
  if (isSupabaseConfigured()) {
    throw new Error("Reset is only available in local mode.");
  }
  await rm(LOCAL_CATALOG_FILE, { force: true });
}
