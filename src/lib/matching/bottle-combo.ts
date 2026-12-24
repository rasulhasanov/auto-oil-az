import type { BottleCombo, BottleComboItem, Oil } from "@/types/domain";

export type BottleVariant = Pick<Oil, "id" | "bottle_size_l" | "price_azn">;

interface DpState {
  totalDeciliters: number;
  totalPriceCents: number;
  totalBottles: number;
  counts: number[];
}

function toDeciliters(liters: number): number {
  return Math.round(liters * 10);
}

function toCents(priceAzn: number): number {
  return Math.round(priceAzn * 100);
}

function formatLiters(liters: number): string {
  return Number.isInteger(liters) ? `${liters}L` : `${Number(liters.toFixed(2))}L`;
}

function isBetterState(candidate: DpState, current: DpState, targetDeciliters: number): boolean {
  const candExcess = candidate.totalDeciliters - targetDeciliters;
  const currExcess = current.totalDeciliters - targetDeciliters;
  if (candExcess !== currExcess) return candExcess < currExcess;
  if (candidate.totalPriceCents !== current.totalPriceCents) {
    return candidate.totalPriceCents < current.totalPriceCents;
  }
  return candidate.totalBottles < current.totalBottles;
}

/**
 * Calculates the optimal bottle combination (e.g., `4L + 1L` for a 4.5L sump)
 * using integer deciliters to avoid floating-point errors.
 *
 * Priority order:
 * 1. Minimum excess oil above required sump capacity
 * 2. Lowest total price in AZN
 * 3. Fewest total bottles
 */
export function calculateOptimalBottleCombo(
  capacityLiters: number,
  variants: BottleVariant[],
): BottleCombo | null {
  if (!Number.isFinite(capacityLiters) || capacityLiters <= 0) {
    return null;
  }

  // Deduplicate identical bottle sizes keeping the cheapest SKU for each size.
  const bestBySize = new Map<number, { variant: BottleVariant; dl: number; cents: number }>();
  for (const variant of variants) {
    const dl = toDeciliters(variant.bottle_size_l);
    if (dl <= 0) continue;
    const cents = toCents(variant.price_azn);
    const existing = bestBySize.get(dl);
    if (!existing || cents < existing.cents) {
      bestBySize.set(dl, { variant, dl, cents });
    }
  }

  const normalized = Array.from(bestBySize.values()).sort((a, b) => b.dl - a.dl);
  if (normalized.length === 0) {
    return null;
  }

  const targetDl = toDeciliters(capacityLiters);
  const maxBottleDl = normalized[0]?.dl ?? targetDl;
  const upperBoundDl = targetDl + maxBottleDl;

  const dp: Array<DpState | undefined> = new Array(upperBoundDl + 1);
  dp[0] = {
    totalDeciliters: 0,
    totalPriceCents: 0,
    totalBottles: 0,
    counts: new Array<number>(normalized.length).fill(0),
  };

  let bestOverTarget: DpState | null = null;

  for (let vol = 0; vol <= upperBoundDl; vol += 1) {
    const state = dp[vol];
    if (!state) continue;

    if (vol >= targetDl) {
      if (!bestOverTarget || isBetterState(state, bestOverTarget, targetDl)) {
        bestOverTarget = state;
      }
      continue;
    }

    for (let i = 0; i < normalized.length; i += 1) {
      const entry = normalized[i];
      if (!entry) continue;
      const nextVol = vol + entry.dl;
      if (nextVol > upperBoundDl) continue;

      const nextCounts = state.counts.slice();
      nextCounts[i] = (nextCounts[i] ?? 0) + 1;

      const candidate: DpState = {
        totalDeciliters: nextVol,
        totalPriceCents: state.totalPriceCents + entry.cents,
        totalBottles: state.totalBottles + 1,
        counts: nextCounts,
      };

      if (nextVol >= targetDl) {
        if (!bestOverTarget || isBetterState(candidate, bestOverTarget, targetDl)) {
          bestOverTarget = candidate;
        }
      } else {
        const existingNext = dp[nextVol];
        if (
          !existingNext ||
          candidate.totalPriceCents < existingNext.totalPriceCents ||
          (candidate.totalPriceCents === existingNext.totalPriceCents &&
            candidate.totalBottles < existingNext.totalBottles)
        ) {
          dp[nextVol] = candidate;
        }
      }
    }
  }

  if (!bestOverTarget) {
    return null;
  }

  const items: BottleComboItem[] = [];
  for (let i = 0; i < normalized.length; i += 1) {
    const count = bestOverTarget.counts[i] ?? 0;
    const entry = normalized[i];
    if (!entry || count <= 0) continue;
    items.push({
      oilId: entry.variant.id,
      bottleSizeL: entry.variant.bottle_size_l,
      count,
      unitPriceAzn: Number((entry.cents / 100).toFixed(2)),
      subtotalAzn: Number(((entry.cents * count) / 100).toFixed(2)),
    });
  }

  items.sort((a, b) => b.bottleSizeL - a.bottleSizeL);

  const summary = items
    .map((item) =>
      item.count > 1
        ? `${item.count} × ${formatLiters(item.bottleSizeL)}`
        : formatLiters(item.bottleSizeL),
    )
    .join(" + ");

  const totalLiters = Number((bestOverTarget.totalDeciliters / 10).toFixed(2));
  const excessLiters = Number(Math.max(0, totalLiters - capacityLiters).toFixed(2));

  return {
    items,
    totalLiters,
    totalPriceAzn: Number((bestOverTarget.totalPriceCents / 100).toFixed(2)),
    totalBottles: bestOverTarget.totalBottles,
    excessLiters,
    summary,
    primaryOilId: items[0]?.oilId ?? normalized[0]!.variant.id,
  };
}
