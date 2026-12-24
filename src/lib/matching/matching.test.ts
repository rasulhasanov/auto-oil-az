import { describe, expect, it } from "vitest";
import { calculateOptimalBottleCombo } from "./bottle-combo";
import { isOilCompatibleWithEngine, matchCompatibleOilOffers } from "./compatibility";
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp";
import type { Engine, Oil } from "@/types/domain";

const baseEngine: Engine = {
  id: "eng-1",
  vehicle_id: "veh-1",
  label: "1.6 Benzin (Nümunə)",
  engine_code: "DEMO-A16",
  power_hp: 120,
  fuel_type: "petrol",
  has_dpf_gpf: false,
  market: "Global",
  sae_viscosity: "5W-30",
  approvals: ["DEMO-API-SP", "DEMO-OEM-A1"],
  capacity_liters: 4.5,
  oil_filter_pn: "DEMO-FLT-101",
};

const makeOil = (overrides: Partial<Oil>): Oil => ({
  id: "oil-1",
  brand: "DemoBrand",
  product_name: "Demo Oil",
  sae_viscosity: "5W-30",
  approvals: ["DEMO-API-SP", "DEMO-OEM-A1"],
  bottle_size_l: 4,
  price_azn: 70,
  seller_name: "Demo Seller",
  in_stock: true,
  is_verified: true,
  is_promoted: false,
  ...overrides,
});

describe("isOilCompatibleWithEngine", () => {
  it("accepts exact viscosity and superset approvals", () => {
    const oil = makeOil({
      sae_viscosity: " 5w30 ",
      approvals: ["demo-api-sp", "DEMO-OEM-A1", "DEMO-EXTRA"],
    });
    expect(isOilCompatibleWithEngine(baseEngine, oil)).toBe(true);
  });

  it("rejects mismatched SAE viscosity even if approvals match", () => {
    const oil = makeOil({ sae_viscosity: "5W-40" });
    expect(isOilCompatibleWithEngine(baseEngine, oil)).toBe(false);
  });

  it("rejects oil missing any required OEM approval even if viscosity matches", () => {
    const oil = makeOil({ approvals: ["DEMO-API-SP"] });
    expect(isOilCompatibleWithEngine(baseEngine, oil)).toBe(false);
  });
});

describe("calculateOptimalBottleCombo", () => {
  it("picks 4L + 1L for 4.5L sump capacity", () => {
    const combo = calculateOptimalBottleCombo(4.5, [
      { id: "v4", bottle_size_l: 4, price_azn: 70 },
      { id: "v1", bottle_size_l: 1, price_azn: 20 },
    ]);
    expect(combo).not.toBeNull();
    expect(combo?.summary).toBe("4L + 1L");
    expect(combo?.totalLiters).toBe(5);
    expect(combo?.totalPriceAzn).toBe(90);
    expect(combo?.excessLiters).toBe(0.5);
  });

  it("picks 5L over 4L + 1L when cheaper with identical excess", () => {
    const combo = calculateOptimalBottleCombo(4.5, [
      { id: "v5", bottle_size_l: 5, price_azn: 84 },
      { id: "v4", bottle_size_l: 4, price_azn: 70 },
      { id: "v1", bottle_size_l: 1, price_azn: 20 },
    ]);
    expect(combo?.summary).toBe("5L");
    expect(combo?.totalPriceAzn).toBe(84);
    expect(combo?.totalBottles).toBe(1);
  });

  it("picks 5L + 1L for 5.2L sump capacity", () => {
    const combo = calculateOptimalBottleCombo(5.2, [
      { id: "v5", bottle_size_l: 5, price_azn: 89 },
      { id: "v1", bottle_size_l: 1, price_azn: 20 },
    ]);
    expect(combo?.summary).toBe("5L + 1L");
    expect(combo?.totalLiters).toBe(6);
    expect(combo?.totalPriceAzn).toBe(109);
  });

  it("picks single 4L bottle for 3.8L sump capacity", () => {
    const combo = calculateOptimalBottleCombo(3.8, [
      { id: "v4", bottle_size_l: 4, price_azn: 62 },
      { id: "v1", bottle_size_l: 1, price_azn: 18 },
    ]);
    expect(combo?.summary).toBe("4L");
    expect(combo?.totalLiters).toBe(4);
    expect(combo?.excessLiters).toBe(0.2);
  });
});

describe("matchCompatibleOilOffers", () => {
  it("excludes incompatible promoted oils and ranks compatible offers commercially second", () => {
    const oils: Oil[] = [
      // Incompatible promoted oil — MUST be excluded
      makeOil({
        id: "bad-1",
        brand: "BadOil",
        product_name: "Wrong Spec",
        approvals: ["DEMO-API-SP"],
        is_promoted: true,
        price_azn: 25,
      }),
      // Compatible unverified, cheaper
      makeOil({
        id: "unv-1",
        brand: "UnverifiedOil",
        product_name: "Budget",
        seller_name: "Seller C",
        bottle_size_l: 5,
        price_azn: 60,
        is_verified: false,
        is_promoted: false,
      }),
      // Compatible verified, higher price
      makeOil({
        id: "ver-1",
        brand: "VerifiedOil",
        product_name: "OEM Spec",
        seller_name: "Seller B",
        bottle_size_l: 5,
        price_azn: 85,
        is_verified: true,
        is_promoted: false,
      }),
      // Compatible promoted + verified
      makeOil({
        id: "pro-1",
        brand: "PromotedOil",
        product_name: "Pro Spec",
        seller_name: "Seller A",
        bottle_size_l: 5,
        price_azn: 95,
        is_verified: true,
        is_promoted: true,
      }),
    ];

    const offers = matchCompatibleOilOffers(baseEngine, oils);
    expect(offers.map((o) => o.brand)).toEqual([
      "PromotedOil",
      "VerifiedOil",
      "UnverifiedOil",
    ]);
  });
});

describe("buildWhatsAppOrderUrl", () => {
  it("encodes all required Azerbaijani order fields into a wa.me URL", () => {
    const url = buildWhatsAppOrderUrl({
      phoneDigits: "+994 50 123 45 67",
      orderId: "ord-123",
      vehicleName: "Nümunə Marka A Model Şəhər (Demo)",
      engineLabel: "1.6 Benzin (Nümunə)",
      engineCode: "DEMO-A16",
      oilName: "DemoOil Alpha Pro Synt 5W-30",
      saeViscosity: "5W-30",
      quantitySummary: "4L + 1L",
      totalPriceAzn: 96,
      sellerName: "Bakı Demo Distribyutor 1",
      mode: "delivery",
      customerPhone: "+994 55 000 11 22",
    });

    expect(url.startsWith("https://wa.me/994501234567?text=")).toBe(true);
    const decoded = decodeURIComponent(url.split("?text=")[1] ?? "");
    expect(decoded).toContain("ord-123");
    expect(decoded).toContain("DEMO-A16");
    expect(decoded).toContain("4L + 1L");
    expect(decoded).toContain("96.00 AZN");
    expect(decoded).toContain("Çatdırılma");
    expect(decoded).toContain("+994 55 000 11 22");
  });
});
