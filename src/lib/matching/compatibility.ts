import type { CompatibleOilOffer, Engine, Oil } from "@/types/domain";
import { calculateOptimalBottleCombo } from "./bottle-combo";

export function normalizeViscosity(value: string): string {
  const cleaned = value.trim().toUpperCase().replace(/\s+/g, "");
  const match = /^(\d{1,2}W)-?(\d{2})$/.exec(cleaned);
  if (match && match[1] && match[2]) {
    return `${match[1]}-${match[2]}`;
  }
  return cleaned;
}

export function normalizeApproval(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, " ");
}

/**
 * Strict hard filter: exact SAE viscosity match AND every approval required
 * by the engine must be present on the oil. Extra approvals on the oil are allowed.
 */
export function isOilCompatibleWithEngine(engine: Engine, oil: Oil): boolean {
  if (normalizeViscosity(engine.sae_viscosity) !== normalizeViscosity(oil.sae_viscosity)) {
    return false;
  }

  const oilApprovals = new Set(oil.approvals.map(normalizeApproval));
  for (const required of engine.approvals) {
    if (!oilApprovals.has(normalizeApproval(required))) {
      return false;
    }
  }

  return true;
}

/**
 * Returns strictly compatible oil offers grouped by product + seller + stock state,
 * with optimal bottle-combo calculations. Commercial ranking applies ONLY after
 * strict compatibility filtering.
 */
export function matchCompatibleOilOffers(engine: Engine, oils: Oil[]): CompatibleOilOffer[] {
  const compatibleSkus = oils.filter((oil) => isOilCompatibleWithEngine(engine, oil));

  const grouped = new Map<string, Oil[]>();
  for (const oil of compatibleSkus) {
    const key = [
      oil.brand.trim().toLowerCase(),
      oil.product_name.trim().toLowerCase(),
      normalizeViscosity(oil.sae_viscosity),
      oil.seller_name.trim().toLowerCase(),
      oil.in_stock ? "1" : "0",
    ].join("|");

    const list = grouped.get(key);
    if (list) {
      list.push(oil);
    } else {
      grouped.set(key, [oil]);
    }
  }

  const offers: CompatibleOilOffer[] = [];
  for (const [offerKey, variants] of grouped.entries()) {
    const first = variants[0];
    if (!first) continue;

    const combo = calculateOptimalBottleCombo(engine.capacity_liters, variants);
    if (!combo) continue;

    const mergedApprovals = Array.from(
      new Set(variants.flatMap((v) => v.approvals.map(normalizeApproval))),
    );

    offers.push({
      offerKey,
      brand: first.brand,
      productName: first.product_name,
      saeViscosity: normalizeViscosity(first.sae_viscosity),
      approvals: mergedApprovals,
      sellerName: first.seller_name,
      inStock: variants.some((v) => v.in_stock),
      isVerified: variants.some((v) => v.is_verified),
      isPromoted: variants.some((v) => v.is_promoted),
      combo,
    });
  }

  return offers.sort((a, b) => {
    if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
    if (a.isPromoted !== b.isPromoted) return a.isPromoted ? -1 : 1;
    if (a.isVerified !== b.isVerified) return a.isVerified ? -1 : 1;
    return a.combo.totalPriceAzn - b.combo.totalPriceAzn;
  });
}
