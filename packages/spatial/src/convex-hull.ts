import { closeRing, haversineKm, normalizePolygonWinding, type LngLat, type Polygon, type Ring } from "@kharta/core";

function cross2d(o: LngLat, a: LngLat, b: LngLat): number {
  return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
}

/**
 * Compute the 2D convex hull of a point set using Andrew's monotone chain algorithm (O(n log n)).
 * Returns a closed CCW ring.
 */
export function convexHull(points: readonly LngLat[]): Ring {
  if (points.length <= 2) {
    return closeRing(points.map((p) => [p[0], p[1]] as LngLat));
  }

  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const deduped: LngLat[] = [];
  for (const p of sorted) {
    const prev = deduped[deduped.length - 1];
    if (!prev || prev[0] !== p[0] || prev[1] !== p[1]) deduped.push([p[0], p[1]]);
  }
  if (deduped.length <= 2) return closeRing(deduped);

  const lower: LngLat[] = [];
  for (const p of deduped) {
    while (lower.length >= 2 && cross2d(lower[lower.length - 2]!, lower[lower.length - 1]!, p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }
  const upper: LngLat[] = [];
  for (let i = deduped.length - 1; i >= 0; i--) {
    const p = deduped[i]!;
    while (upper.length >= 2 && cross2d(upper[upper.length - 2]!, upper[upper.length - 1]!, p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }

  lower.pop();
  upper.pop();
  return closeRing([...lower, ...upper]);
}

/** Return convex hull as a normalized Polygon. */
export function convexHullPolygon(points: readonly LngLat[]): Polygon {
  const ring = convexHull(points);
  if (ring.length < 4) return [];
  return normalizePolygonWinding([ring]);
}

/** Maximum geodesic pairwise distance across a point set (computed via convex hull vertices). */
export function spatialDiameterKm(points: readonly LngLat[]): {
  distanceKm: number;
  a: LngLat;
  b: LngLat;
} {
  if (points.length === 0) return { distanceKm: 0, a: [0, 0], b: [0, 0] };
  if (points.length === 1) return { distanceKm: 0, a: points[0]!, b: points[0]! };
  const hull = convexHull(points);
  let best = -1;
  let bestA = hull[0]!;
  let bestB = hull[0]!;
  const n = hull.length - 1;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const d = haversineKm(hull[i]!, hull[j]!);
      if (d > best) {
        best = d;
        bestA = hull[i]!;
        bestB = hull[j]!;
      }
    }
  }
  return { distanceKm: best, a: bestA, b: bestB };
}
