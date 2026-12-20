import { haversineKm, type DemandNode } from "./p-median.js";

export interface StoreSite {
  readonly id: string;
  readonly name: string;
  readonly lon: number;
  readonly lat: number;
  readonly attractiveness: number; // e.g. floor area m2, SKU count, or rating weight
}

export interface HuffAllocation {
  readonly demandId: string;
  readonly demandName: string;
  readonly shares: ReadonlyArray<{ readonly storeId: string; readonly storeName: string; readonly sharePct: number; readonly distanceKm: number }>;
  readonly dominantStoreId: string;
}

/**
 * Huff Gravity Retail Catchment Model: P(i -> j) = (A_j / d_ij^beta) / sum(A_k / d_ik^beta).
 */
export function computeHuffCatchment(
  demands: readonly DemandNode[],
  stores: readonly StoreSite[],
  distanceDecayBeta = 1.8
): HuffAllocation[] {
  if (stores.length === 0) return [];
  const beta = Math.max(0.2, distanceDecayBeta);
  return demands.map((d) => {
    const raw = stores.map((s) => {
      const dist = Math.max(1, haversineKm(d, s));
      const utility = Math.max(0.01, s.attractiveness) / Math.pow(dist, beta);
      return { storeId: s.id, storeName: s.name, distanceKm: Number(dist.toFixed(1)), utility };
    });
    const sum = raw.reduce((acc, r) => acc + r.utility, 0) || 1;
    const shares = raw
      .map((r) => ({
        storeId: r.storeId,
        storeName: r.storeName,
        distanceKm: r.distanceKm,
        sharePct: Number(((r.utility / sum) * 100).toFixed(1)),
      }))
      .sort((a, b) => b.sharePct - a.sharePct);
    return {
      demandId: d.id,
      demandName: d.name,
      shares,
      dominantStoreId: shares[0]!.storeId,
    };
  });
}

/** Partition a bounding box into discrete nearest-site Voronoi grid cells. */
export function computeVoronoiGrid(
  sites: ReadonlyArray<{ id: string; lon: number; lat: number }>,
  bbox: readonly [number, number, number, number] = [-17.1, 20.8, -1.0, 35.9],
  cols = 24,
  rows = 24
): Array<{ lon: number; lat: number; nearestSiteId: string; distanceKm: number }> {
  if (sites.length === 0) return [];
  const [minLon, minLat, maxLon, maxLat] = bbox;
  const cells: Array<{ lon: number; lat: number; nearestSiteId: string; distanceKm: number }> = [];
  for (let r = 0; r < rows; r++) {
    const lat = minLat + ((r + 0.5) / rows) * (maxLat - minLat);
    for (let c = 0; c < cols; c++) {
      const lon = minLon + ((c + 0.5) / cols) * (maxLon - minLon);
      let bestId = sites[0]!.id;
      let bestD = haversineKm({ lon, lat }, sites[0]!);
      for (let i = 1; i < sites.length; i++) {
        const d = haversineKm({ lon, lat }, sites[i]!);
        if (d < bestD) {
          bestD = d;
          bestId = sites[i]!.id;
        }
      }
      cells.push({
        lon: Number(lon.toFixed(3)),
        lat: Number(lat.toFixed(3)),
        nearestSiteId: bestId,
        distanceKm: Number(bestD.toFixed(1)),
      });
    }
  }
  return cells;
}
