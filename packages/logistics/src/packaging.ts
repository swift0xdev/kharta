/**
 * Parcel box recommendation, volumetric optimization, and daily dispatch manifest builder.
 */

import { computeVolumetricWeightKg, quoteCarrierShipment, DEFAULT_MOROCCO_RATE_CARDS, type CarrierRateCard } from "./carriers.js";

export interface BoxTemplate {
  readonly id: string;
  readonly label: string;
  readonly lengthCm: number;
  readonly widthCm: number;
  readonly heightCm: number;
  readonly maxWeightKg: number;
  readonly unitCostMad: number;
}

export const STANDARD_MOROCCO_BOXES: readonly BoxTemplate[] = [
  { id: "flyer-s", label: "Poly Mailer S", lengthCm: 25, widthCm: 18, heightCm: 3, maxWeightKg: 1.5, unitCostMad: 1.5 },
  { id: "flyer-m", label: "Poly Mailer M", lengthCm: 35, widthCm: 25, heightCm: 5, maxWeightKg: 3, unitCostMad: 2.2 },
  { id: "box-xs", label: "Carton XS", lengthCm: 20, widthCm: 15, heightCm: 12, maxWeightKg: 3, unitCostMad: 4.0 },
  { id: "box-s", label: "Carton S", lengthCm: 30, widthCm: 22, heightCm: 15, maxWeightKg: 6, unitCostMad: 5.5 },
  { id: "box-m", label: "Carton M", lengthCm: 40, widthCm: 30, heightCm: 20, maxWeightKg: 12, unitCostMad: 8.5 },
  { id: "box-l", label: "Carton L", lengthCm: 50, widthCm: 40, heightCm: 30, maxWeightKg: 25, unitCostMad: 13.0 },
  { id: "box-xl", label: "Carton XL", lengthCm: 60, widthCm: 45, heightCm: 40, maxWeightKg: 40, unitCostMad: 19.0 },
];

export interface SelectedBoxResult {
  readonly box: BoxTemplate | null;
  readonly volumetricWeightKg: number;
  readonly billableWeightKg: number;
  readonly fillEfficiencyPct: number;
}

/** Pick the smallest standard carton/flyer that encloses the item dimensions and weight. */
export function selectOptimalBox(
  itemLengthCm: number,
  itemWidthCm: number,
  itemHeightCm: number,
  itemWeightKg: number,
  boxes: readonly BoxTemplate[] = STANDARD_MOROCCO_BOXES
): SelectedBoxResult {
  const itemSorted = [itemLengthCm, itemWidthCm, itemHeightCm].map((n) => Math.max(0.1, n)).sort((a, b) => b - a);
  const itemVol = itemSorted[0]! * itemSorted[1]! * itemSorted[2]!;
  let best: BoxTemplate | null = null;
  let bestVol = Infinity;

  for (const box of boxes) {
    if (itemWeightKg > box.maxWeightKg) continue;
    const bSorted = [box.lengthCm, box.widthCm, box.heightCm].sort((a, b) => b - a);
    if (bSorted[0]! >= itemSorted[0]! && bSorted[1]! >= itemSorted[1]! && bSorted[2]! >= itemSorted[2]!) {
      const vol = bSorted[0]! * bSorted[1]! * bSorted[2]!;
      if (vol < bestVol) {
        bestVol = vol;
        best = box;
      }
    }
  }

  if (!best) {
    const fallbackVolKg = computeVolumetricWeightKg(itemLengthCm, itemWidthCm, itemHeightCm);
    return {
      box: null,
      volumetricWeightKg: fallbackVolKg,
      billableWeightKg: Number(Math.max(itemWeightKg, fallbackVolKg).toFixed(2)),
      fillEfficiencyPct: 0,
    };
  }
  const volKg = computeVolumetricWeightKg(best.lengthCm, best.widthCm, best.heightCm);
  return {
    box: best,
    volumetricWeightKg: volKg,
    billableWeightKg: Number(Math.max(itemWeightKg, volKg).toFixed(2)),
    fillEfficiencyPct: Number(Math.min(100, (itemVol / bestVol) * 100).toFixed(1)),
  };
}

export interface ManifestParcel {
  readonly orderId: string;
  readonly origin: string;
  readonly destination: string;
  readonly weightKg: number;
  readonly codAmountMad: number;
  readonly fragile?: boolean;
  readonly phone?: string;
}

export interface ManifestSummary {
  readonly totalParcels: number;
  readonly totalWeightKg: number;
  readonly totalCodMad: number;
  readonly totalShippingMad: number;
  readonly netExpectedRemittanceMad: number;
  readonly zoneCounts: Readonly<Record<1 | 2 | 3 | 4, number>>;
  readonly rows: readonly {
    readonly orderId: string;
    readonly destination: string;
    readonly zone: 1 | 2 | 3 | 4;
    readonly weightKg: number;
    readonly codAmountMad: number;
    readonly shippingMad: number;
    readonly netMad: number;
  }[];
}

export function buildDispatchManifest(
  parcels: readonly ManifestParcel[],
  rateCard: CarrierRateCard = DEFAULT_MOROCCO_RATE_CARDS[1]!
): ManifestSummary {
  const zoneCounts: Record<1 | 2 | 3 | 4, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  let totalWeightKg = 0;
  let totalCodMad = 0;
  let totalShippingMad = 0;
  const rows: ManifestSummary["rows"][number][] = [];

  for (const p of parcels) {
    const q = quoteCarrierShipment(
      {
        origin: p.origin,
        destination: p.destination,
        weightKg: p.weightKg,
        codAmountMad: p.codAmountMad,
        ...(p.fragile !== undefined ? { fragile: p.fragile } : {}),
      },
      rateCard
    );
    zoneCounts[q.zone]++;
    totalWeightKg += q.billableWeightKg;
    totalCodMad += p.codAmountMad;
    totalShippingMad += q.totalMad;
    rows.push({
      orderId: p.orderId,
      destination: p.destination,
      zone: q.zone,
      weightKg: q.billableWeightKg,
      codAmountMad: Number(p.codAmountMad.toFixed(2)),
      shippingMad: q.totalMad,
      netMad: Number((p.codAmountMad - q.totalMad).toFixed(2)),
    });
  }

  return {
    totalParcels: parcels.length,
    totalWeightKg: Number(totalWeightKg.toFixed(2)),
    totalCodMad: Number(totalCodMad.toFixed(2)),
    totalShippingMad: Number(totalShippingMad.toFixed(2)),
    netExpectedRemittanceMad: Number((totalCodMad - totalShippingMad).toFixed(2)),
    zoneCounts,
    rows,
  };
}

function csvSafe(v: string | number): string {
  const s = String(v);
  const guarded = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\r\n]/.test(guarded) ? `"${guarded.replace(/"/g, '""')}"` : guarded;
}

export function manifestToCsv(summary: ManifestSummary): string {
  const lines = ["order_id,destination,zone,weight_kg,cod_mad,shipping_mad,net_mad"];
  for (const r of summary.rows) {
    lines.push([r.orderId, r.destination, r.zone, r.weightKg, r.codAmountMad, r.shippingMad, r.netMad].map(csvSafe).join(","));
  }
  lines.push(["TOTAL", "", "", summary.totalWeightKg, summary.totalCodMad, summary.totalShippingMad, summary.netExpectedRemittanceMad].map(csvSafe).join(","));
  return lines.join("\r\n");
}
