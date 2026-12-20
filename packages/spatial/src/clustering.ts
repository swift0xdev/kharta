import { haversineKm, type LngLat, type Polygon } from "@kharta/core";
import { convexHullPolygon } from "./convex-hull.js";
import { pointsCentroid } from "./measures.js";

export interface ClusterResult {
  k: number;
  assignments: number[];
  centroids: LngLat[];
  hulls: Polygon[];
  sizes: number[];
  inertiaKm2: number;
}

export interface DbscanResult {
  clusterCount: number;
  /** Cluster index >= 0 for core/border points, -1 for noise. */
  assignments: number[];
  noiseCount: number;
  clusters: number[][];
}

/** Deterministic Mulberry32 PRNG for reproducible K-means++ seeding. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic geospatial K-means++ clustering using spherical haversine distances.
 */
export function kmeansGeo(
  points: readonly LngLat[],
  k: number,
  options: { maxIter?: number; seed?: number } = {}
): ClusterResult {
  const n = points.length;
  const maxIter = options.maxIter ?? 40;
  const effK = Math.max(1, Math.min(k, n));
  if (n === 0) {
    return { k: 0, assignments: [], centroids: [], hulls: [], sizes: [], inertiaKm2: 0 };
  }

  const rand = mulberry32(options.seed ?? 0x53574946);
  const centroids: LngLat[] = [];
  centroids.push(points[Math.floor(rand() * n)]!);

  // K-means++ weighted farthest-center initialization
  while (centroids.length < effK) {
    const dists = new Float64Array(n);
    let total = 0;
    for (let i = 0; i < n; i++) {
      let best = Infinity;
      for (const c of centroids) {
        const d = haversineKm(points[i]!, c);
        if (d < best) best = d;
      }
      dists[i] = best * best;
      total += dists[i]!;
    }
    if (total === 0) {
      centroids.push(points[centroids.length % n]!);
      continue;
    }
    let threshold = rand() * total;
    let picked = 0;
    for (let i = 0; i < n; i++) {
      threshold -= dists[i]!;
      if (threshold <= 0) {
        picked = i;
        break;
      }
    }
    centroids.push(points[picked]!);
  }

  const assignments = new Array<number>(n).fill(0);
  for (let iter = 0; iter < maxIter; iter++) {
    let changed = false;
    for (let i = 0; i < n; i++) {
      let bestC = 0;
      let bestD = Infinity;
      for (let c = 0; c < effK; c++) {
        const d = haversineKm(points[i]!, centroids[c]!);
        if (d < bestD) {
          bestD = d;
          bestC = c;
        }
      }
      if (assignments[i] !== bestC) {
        assignments[i] = bestC;
        changed = true;
      }
    }
    if (!changed && iter > 0) break;

    const groups: LngLat[][] = Array.from({ length: effK }, () => []);
    for (let i = 0; i < n; i++) groups[assignments[i]!]!.push(points[i]!);
    for (let c = 0; c < effK; c++) {
      if (groups[c]!.length > 0) centroids[c] = pointsCentroid(groups[c]!);
    }
  }

  const groups: LngLat[][] = Array.from({ length: effK }, () => []);
  let inertiaKm2 = 0;
  for (let i = 0; i < n; i++) {
    const c = assignments[i]!;
    groups[c]!.push(points[i]!);
    const d = haversineKm(points[i]!, centroids[c]!);
    inertiaKm2 += d * d;
  }

  return {
    k: effK,
    assignments,
    centroids,
    hulls: groups.map((g) => (g.length >= 3 ? convexHullPolygon(g) : [])),
    sizes: groups.map((g) => g.length),
    inertiaKm2: Number(inertiaKm2.toFixed(2)),
  };
}

/**
 * Geospatial DBSCAN density-based clustering (great for identifying Moroccan urban/COD clusters).
 */
export function dbscanGeo(
  points: readonly LngLat[],
  epsKm: number,
  minPoints = 3
): DbscanResult {
  const n = points.length;
  const UNVISITED = -2;
  const NOISE = -1;
  const labels = new Array<number>(n).fill(UNVISITED);
  let clusterId = 0;

  const regionQuery = (idx: number): number[] => {
    const out: number[] = [];
    const p = points[idx]!;
    for (let j = 0; j < n; j++) {
      if (haversineKm(p, points[j]!) <= epsKm) out.push(j);
    }
    return out;
  };

  for (let i = 0; i < n; i++) {
    if (labels[i] !== UNVISITED) continue;
    const neighbors = regionQuery(i);
    if (neighbors.length < minPoints) {
      labels[i] = NOISE;
      continue;
    }
    labels[i] = clusterId;
    const queue = neighbors.filter((x) => x !== i);
    const inQueue = new Set(queue);
    while (queue.length > 0) {
      const curr = queue.shift()!;
      if (labels[curr] === NOISE) labels[curr] = clusterId;
      if (labels[curr] !== UNVISITED) continue;
      labels[curr] = clusterId;
      const n2 = regionQuery(curr);
      if (n2.length >= minPoints) {
        for (const cand of n2) {
          if (labels[cand] === UNVISITED && !inQueue.has(cand)) {
            inQueue.add(cand);
            queue.push(cand);
          }
        }
      }
    }
    clusterId++;
  }

  const clusters: number[][] = Array.from({ length: clusterId }, () => []);
  let noiseCount = 0;
  for (let i = 0; i < n; i++) {
    if (labels[i] === NOISE) noiseCount++;
    else clusters[labels[i]!]!.push(i);
  }
  return { clusterCount: clusterId, assignments: labels, noiseCount, clusters };
}

/** Mean silhouette score [-1..1] measuring separation quality of a clustering. */
export function silhouetteScore(points: readonly LngLat[], assignments: readonly number[]): number {
  const n = points.length;
  if (n < 3) return 0;
  const clusterIds = [...new Set(assignments.filter((a) => a >= 0))];
  if (clusterIds.length < 2) return 0;

  let total = 0;
  let counted = 0;
  for (let i = 0; i < n; i++) {
    const ci = assignments[i]!;
    if (ci < 0) continue;
    const sums = new Map<number, number>();
    const counts = new Map<number, number>();
    for (let j = 0; j < n; j++) {
      if (i === j || assignments[j]! < 0) continue;
      const cj = assignments[j]!;
      sums.set(cj, (sums.get(cj) ?? 0) + haversineKm(points[i]!, points[j]!));
      counts.set(cj, (counts.get(cj) ?? 0) + 1);
    }
    const ownCount = counts.get(ci) ?? 0;
    if (ownCount === 0) continue;
    const a = (sums.get(ci) ?? 0) / ownCount;
    let b = Infinity;
    for (const cid of clusterIds) {
      if (cid === ci) continue;
      const cnt = counts.get(cid) ?? 0;
      if (cnt === 0) continue;
      const avg = (sums.get(cid) ?? 0) / cnt;
      if (avg < b) b = avg;
    }
    if (!Number.isFinite(b)) continue;
    total += (b - a) / Math.max(a, b, 1e-9);
    counted++;
  }
  return counted === 0 ? 0 : Number((total / counted).toFixed(4));
}
