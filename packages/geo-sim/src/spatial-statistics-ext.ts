/**
 * Extended Spatial Statistics & Interpolation Helpers:
 * - Inverse Distance Weighting (IDW) interpolation on WGS84 points
 * - Spatial Location Quotient (LQ) & regional specialization index
 * - Deterministic K-Means++ clustering over Moroccan lon/lat points
 * - Weighted mean center & standard deviational ellipse axes
 */
import { haversineKm } from "./p-median.js";

export interface IdwSample {
  readonly lon: number;
  readonly lat: number;
  readonly value: number;
}

/**
 * Predict value at (lon, lat) using Inverse Distance Weighting (power p=2 default).
 */
export function interpolateIdw(
  targetLon: number,
  targetLat: number,
  samples: readonly IdwSample[],
  power = 2
): number {
  if (samples.length === 0) return 0;
  let num = 0;
  let den = 0;
  for (const s of samples) {
    const dist = haversineKm({ lon: targetLon, lat: targetLat }, s);
    if (dist < 1e-4) return s.value;
    const w = 1 / Math.pow(dist, Math.max(0.5, power));
    num += w * s.value;
    den += w;
  }
  return den > 0 ? Math.round((num / den) * 1000) / 1000 : 0;
}

/**
 * Build a regular IDW interpolated raster grid over a bounding box.
 */
export function buildIdwGrid(
  samples: readonly IdwSample[],
  bbox: readonly [number, number, number, number],
  cols = 16,
  rows = 16,
  power = 2
): readonly { readonly lon: number; readonly lat: number; readonly value: number }[] {
  const [minLon, minLat, maxLon, maxLat] = bbox;
  const out: { readonly lon: number; readonly lat: number; readonly value: number }[] = [];
  for (let r = 0; r < rows; r++) {
    const lat = minLat + ((r + 0.5) / rows) * (maxLat - minLat);
    for (let c = 0; c < cols; c++) {
      const lon = minLon + ((c + 0.5) / cols) * (maxLon - minLon);
      out.push({
        lon: Math.round(lon * 10000) / 10000,
        lat: Math.round(lat * 10000) / 10000,
        value: interpolateIdw(lon, lat, samples, power),
      });
    }
  }
  return out;
}

/**
 * Compute Location Quotient (LQ) measuring regional concentration vs national baseline:
 * LQ = (regionSector / regionTotal) / (nationalSector / nationalTotal)
 * LQ > 1.25 indicates strong regional specialization.
 */
export function computeLocationQuotient(
  regionSector: number,
  regionTotal: number,
  nationalSector: number,
  nationalTotal: number
): { readonly lq: number; readonly interpretation: "specialized" | "average" | "underrepresented" } {
  if (regionTotal <= 0 || nationalTotal <= 0 || nationalSector <= 0) {
    return { lq: 0, interpretation: "underrepresented" };
  }
  const lq = (regionSector / regionTotal) / (nationalSector / nationalTotal);
  const rounded = Math.round(lq * 1000) / 1000;
  return {
    lq: rounded,
    interpretation: rounded >= 1.25 ? "specialized" : rounded <= 0.75 ? "underrepresented" : "average",
  };
}

/**
 * Weighted geographic mean center & standard distance dispersion (km).
 */
export function computeSpatialDistribution(
  points: readonly { readonly lon: number; readonly lat: number; readonly weight?: number }[]
): {
  readonly centerLon: number;
  readonly centerLat: number;
  readonly stdDistanceKm: number;
  readonly maxRadiusKm: number;
} {
  if (points.length === 0) {
    return { centerLon: 0, centerLat: 0, stdDistanceKm: 0, maxRadiusKm: 0 };
  }
  let wSum = 0;
  let lonSum = 0;
  let latSum = 0;
  for (const p of points) {
    const w = Math.max(0.0001, p.weight ?? 1);
    wSum += w;
    lonSum += p.lon * w;
    latSum += p.lat * w;
  }
  const cLon = lonSum / wSum;
  const cLat = latSum / wSum;
  let sqSum = 0;
  let maxR = 0;
  for (const p of points) {
    const w = Math.max(0.0001, p.weight ?? 1);
    const d = haversineKm({ lon: cLon, lat: cLat }, p);
    sqSum += w * d * d;
    if (d > maxR) maxR = d;
  }
  return {
    centerLon: Math.round(cLon * 10000) / 10000,
    centerLat: Math.round(cLat * 10000) / 10000,
    stdDistanceKm: Math.round(Math.sqrt(sqSum / wSum) * 10) / 10,
    maxRadiusKm: Math.round(maxR * 10) / 10,
  };
}

/**
 * Deterministic K-Means++ clustering over geographic coordinates (seeded farthest-point init).
 */
export function runSpatialKMeans(
  points: readonly { readonly id: string; readonly lon: number; readonly lat: number }[],
  k: number,
  maxIterations = 20
): readonly {
  readonly clusterId: number;
  readonly centerLon: number;
  readonly centerLat: number;
  readonly memberIds: readonly string[];
}[] {
  if (points.length === 0) return [];
  const kk = Math.max(1, Math.min(points.length, Math.floor(k)));
  const centers: { lon: number; lat: number }[] = [{ lon: points[0]!.lon, lat: points[0]!.lat }];

  // Farthest-first deterministic seeding
  while (centers.length < kk) {
    let bestIdx = 0;
    let bestDist = -1;
    for (let i = 0; i < points.length; i++) {
      const p = points[i]!;
      const nearest = Math.min(...centers.map((c) => haversineKm(p, c)));
      if (nearest > bestDist) {
        bestDist = nearest;
        bestIdx = i;
      }
    }
    centers.push({ lon: points[bestIdx]!.lon, lat: points[bestIdx]!.lat });
  }

  let assignments = new Array<number>(points.length).fill(0);
  for (let it = 0; it < maxIterations; it++) {
    let changed = false;
    const next = points.map((p) => {
      let bestC = 0;
      let bestD = Infinity;
      for (let c = 0; c < kk; c++) {
        const d = haversineKm(p, centers[c]!);
        if (d < bestD) {
          bestD = d;
          bestC = c;
        }
      }
      return bestC;
    });
    for (let i = 0; i < points.length; i++) {
      if (next[i] !== assignments[i]) changed = true;
    }
    assignments = next;
    for (let c = 0; c < kk; c++) {
      const members = points.filter((_, idx) => assignments[idx] === c);
      if (members.length > 0) {
        centers[c] = {
          lon: members.reduce((a, m) => a + m.lon, 0) / members.length,
          lat: members.reduce((a, m) => a + m.lat, 0) / members.length,
        };
      }
    }
    if (!changed) break;
  }

  return centers.map((c, idx) => ({
    clusterId: idx + 1,
    centerLon: Math.round(c.lon * 10000) / 10000,
    centerLat: Math.round(c.lat * 10000) / 10000,
    memberIds: points.filter((_, pi) => assignments[pi] === idx).map((p) => p.id),
  }));
}
