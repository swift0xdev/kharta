/**
 * Spatial Hotspot Detection (Getis-Ord Gi* z-score), Distance Clustering (DBSCAN-lite),
 * and Service Coverage Gap Analyzer.
 */
import { haversineKm } from "./p-median.js";

export interface SpatialPointValue {
  readonly id: string;
  readonly lon: number;
  readonly lat: number;
  readonly value: number;
}

export interface HotspotResult {
  readonly id: string;
  readonly lon: number;
  readonly lat: number;
  readonly value: number;
  readonly giStarZScore: number;
  readonly classification: "hot_99" | "hot_95" | "neutral" | "cold_95" | "cold_99";
}

/**
 * Compute Getis-Ord Gi* local hotspot statistic using fixed distance band (in km).
 */
export function computeGetisOrdHotspots(
  points: readonly SpatialPointValue[],
  bandwidthKm = 120
): readonly HotspotResult[] {
  const n = points.length;
  if (n < 3) {
    return points.map((p) => ({
      id: p.id,
      lon: p.lon,
      lat: p.lat,
      value: p.value,
      giStarZScore: 0,
      classification: "neutral",
    }));
  }

  const mean = points.reduce((a, p) => a + p.value, 0) / n;
  const variance = points.reduce((a, p) => a + (p.value - mean) ** 2, 0) / n;
  const std = Math.sqrt(Math.max(1e-9, variance));

  return points.map((pi) => {
    let wSum = 0;
    let wSqSum = 0;
    let wxSum = 0;
    for (const pj of points) {
      const dist = haversineKm(pi, pj);
      if (dist <= bandwidthKm) {
        const w = 1;
        wSum += w;
        wSqSum += w * w;
        wxSum += w * pj.value;
      }
    }
    const denom = std * Math.sqrt(Math.max(1e-9, (n * wSqSum - wSum * wSum) / (n - 1)));
    const z = denom > 0 ? (wxSum - mean * wSum) / denom : 0;
    let classification: HotspotResult["classification"] = "neutral";
    if (z >= 2.576) classification = "hot_99";
    else if (z >= 1.96) classification = "hot_95";
    else if (z <= -2.576) classification = "cold_99";
    else if (z <= -1.96) classification = "cold_95";
    return {
      id: pi.id,
      lon: pi.lon,
      lat: pi.lat,
      value: pi.value,
      giStarZScore: Math.round(z * 1000) / 1000,
      classification,
    };
  });
}

/**
 * Simple deterministic DBSCAN-style geographic clustering over lon/lat points.
 */
export function clusterSpatialPoints(
  points: readonly { readonly id: string; readonly lon: number; readonly lat: number }[],
  epsKm = 50,
  minPoints = 2
): {
  readonly clusters: readonly { readonly clusterId: number; readonly memberIds: readonly string[]; readonly centroidLon: number; readonly centroidLat: number }[];
  readonly noiseIds: readonly string[];
} {
  const visited = new Set<number>();
  const assigned = new Set<number>();
  const clusters: { readonly clusterId: number; readonly memberIds: readonly string[]; readonly centroidLon: number; readonly centroidLat: number }[] = [];
  const noise: string[] = [];

  const neighborsOf = (idx: number): number[] => {
    const p = points[idx]!;
    const out: number[] = [];
    for (let j = 0; j < points.length; j++) {
      if (haversineKm(p, points[j]!) <= epsKm) {
        out.push(j);
      }
    }
    return out;
  };

  for (let i = 0; i < points.length; i++) {
    if (visited.has(i)) continue;
    visited.add(i);
    const seed = neighborsOf(i);
    if (seed.length < minPoints) {
      noise.push(points[i]!.id);
      continue;
    }
    const clusterId = clusters.length + 1;
    const members: number[] = [];
    const queue = [...seed];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (!visited.has(cur)) {
        visited.add(cur);
        const curN = neighborsOf(cur);
        if (curN.length >= minPoints) queue.push(...curN);
      }
      if (!assigned.has(cur)) {
        assigned.add(cur);
        members.push(cur);
      }
    }
    const cLon = members.reduce((a, m) => a + points[m]!.lon, 0) / Math.max(1, members.length);
    const cLat = members.reduce((a, m) => a + points[m]!.lat, 0) / Math.max(1, members.length);
    clusters.push({
      clusterId,
      memberIds: members.map((m) => points[m]!.id),
      centroidLon: Math.round(cLon * 10000) / 10000,
      centroidLat: Math.round(cLat * 10000) / 10000,
    });
  }

  return {
    clusters,
    noiseIds: noise.filter((id) => !clusters.some((c) => c.memberIds.includes(id))),
  };
}

/**
 * Identify demand points farthest from any existing facility (underserved coverage gaps).
 */
export function findCoverageGaps(
  demandPoints: readonly { readonly id: string; readonly lon: number; readonly lat: number; readonly weight: number }[],
  facilities: readonly { readonly id: string; readonly lon: number; readonly lat: number }[],
  slaRadiusKm = 150
): {
  readonly coveragePctWithinSla: number;
  readonly weightedCoveragePctWithinSla: number;
  readonly worstGapDistanceKm: number;
  readonly uncovered: readonly { readonly id: string; readonly nearestFacilityId: string | null; readonly distanceKm: number; readonly weight: number }[];
} {
  let coveredCount = 0;
  let totalWeight = 0;
  let coveredWeight = 0;
  let worstDist = 0;
  const uncovered: { readonly id: string; readonly nearestFacilityId: string | null; readonly distanceKm: number; readonly weight: number }[] = [];

  for (const d of demandPoints) {
    totalWeight += d.weight;
    let bestId: string | null = null;
    let bestDist = Infinity;
    for (const f of facilities) {
      const dist = haversineKm(d, f);
      if (dist < bestDist) {
        bestDist = dist;
        bestId = f.id;
      }
    }
    if (bestDist <= slaRadiusKm) {
      coveredCount++;
      coveredWeight += d.weight;
    } else {
      uncovered.push({
        id: d.id,
        nearestFacilityId: bestId,
        distanceKm: Number.isFinite(bestDist) ? Math.round(bestDist * 10) / 10 : -1,
        weight: d.weight,
      });
    }
    if (Number.isFinite(bestDist) && bestDist > worstDist) worstDist = bestDist;
  }

  return {
    coveragePctWithinSla: demandPoints.length > 0 ? Math.round((coveredCount / demandPoints.length) * 1000) / 10 : 0,
    weightedCoveragePctWithinSla: totalWeight > 0 ? Math.round((coveredWeight / totalWeight) * 1000) / 10 : 0,
    worstGapDistanceKm: Math.round(worstDist * 10) / 10,
    uncovered: uncovered.sort((a, b) => b.distanceKm - a.distanceKm),
  };
}
