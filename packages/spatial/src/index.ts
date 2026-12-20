import { haversineKm, pointInMultiPolygon, StaticRTree, type KhbFeature, type KhbLayer, type LngLat } from "@kharta/core";

export * from "./measures.js";
export * from "./convex-hull.js";
export * from "./buffer.js";
export * from "./grid.js";
export * from "./clustering.js";
export * from "./stats.js";

/** Find K nearest features by centroid distance (with optional filter). */
export function kNearestFeatures(
  target: LngLat,
  features: readonly KhbFeature[],
  k = 5
): Array<{ feature: KhbFeature; distanceKm: number }> {
  const out: Array<{ feature: KhbFeature; distanceKm: number }> = [];
  for (const f of features) {
    const c = f.meta.centroid;
    if (!c) continue;
    out.push({ feature: f, distanceKm: Number(haversineKm(target, c).toFixed(2)) });
  }
  out.sort((a, b) => a.distanceKm - b.distanceKm);
  return out.slice(0, Math.max(0, k));
}

/** Vectorized R-tree-accelerated batch point-in-polygon assignment. */
export function batchPointsInLayer(
  points: readonly LngLat[],
  layer: KhbLayer
): Array<KhbFeature | null> {
  const tree = new StaticRTree(layer.features.map((f) => f.bbox));
  const out: Array<KhbFeature | null> = new Array(points.length);
  for (let i = 0; i < points.length; i++) {
    const [lon, lat] = points[i]!;
    const candidates = tree.searchPoint(lon, lat);
    let matched: KhbFeature | null = null;
    for (const idx of candidates) {
      const f = layer.features[idx]!;
      if (pointInMultiPolygon(lon, lat, f.polygons, f.bbox)) {
        matched = f;
        break;
      }
    }
    out[i] = matched;
  }
  return out;
}
