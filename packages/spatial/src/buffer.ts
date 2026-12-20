import { closeRing, normalizePolygonWinding, type BBox, type LngLat, type Polygon, type Ring } from "@kharta/core";
import { destinationKm } from "./measures.js";
import { convexHull } from "./convex-hull.js";

/**
 * Generate a geodesic circle polygon around `center` using WGS84 Vincenty direct rays.
 */
export function circleBuffer(center: LngLat, radiusKm: number, steps = 48): Polygon {
  const segs = Math.max(8, steps);
  const ring: Ring = [];
  for (let i = 0; i < segs; i++) {
    const bearing = (i / segs) * 360;
    ring.push(destinationKm(center, bearing, radiusKm));
  }
  return normalizePolygonWinding([closeRing(ring)]);
}

/**
 * Approximate geodesic corridor buffer around a polyline using unioned segment capsules
 * (returns a convex-envelope or per-segment polygon list depending on mode).
 */
export function corridorSegmentBuffers(
  line: readonly LngLat[],
  radiusKm: number,
  steps = 20
): Polygon[] {
  const polys: Polygon[] = [];
  for (let i = 0; i < line.length - 1; i++) {
    const a = circleBuffer(line[i]!, radiusKm, steps)[0]!;
    const b = circleBuffer(line[i + 1]!, radiusKm, steps)[0]!;
    const hull = convexHull([...a, ...b]);
    if (hull.length >= 4) polys.push(normalizePolygonWinding([hull]));
  }
  return polys;
}

/**
 * Sutherland-Hodgman polygon ring clipping against an axis-aligned bounding box.
 */
export function clipRingToBBox(ring: Ring, bbox: BBox): Ring {
  const [minX, minY, maxX, maxY] = bbox;
  let output: LngLat[] = ring.slice(0, ring.length > 1 && ring[0]![0] === ring[ring.length - 1]![0] && ring[0]![1] === ring[ring.length - 1]![1] ? -1 : undefined);

  const clipEdge = (
    pts: LngLat[],
    inside: (p: LngLat) => boolean,
    intersect: (a: LngLat, b: LngLat) => LngLat
  ): LngLat[] => {
    if (pts.length === 0) return [];
    const out: LngLat[] = [];
    let prev = pts[pts.length - 1]!;
    let prevIn = inside(prev);
    for (const curr of pts) {
      const currIn = inside(curr);
      if (currIn) {
        if (!prevIn) out.push(intersect(prev, curr));
        out.push(curr);
      } else if (prevIn) {
        out.push(intersect(prev, curr));
      }
      prev = curr;
      prevIn = currIn;
    }
    return out;
  };

  const ixX = (a: LngLat, b: LngLat, x: number): LngLat => {
    const t = (x - a[0]) / (b[0] - a[0] || 1e-12);
    return [x, a[1] + (b[1] - a[1]) * t];
  };
  const ixY = (a: LngLat, b: LngLat, y: number): LngLat => {
    const t = (y - a[1]) / (b[1] - a[1] || 1e-12);
    return [a[0] + (b[0] - a[0]) * t, y];
  };

  output = clipEdge(output, (p) => p[0] >= minX, (a, b) => ixX(a, b, minX));
  output = clipEdge(output, (p) => p[0] <= maxX, (a, b) => ixX(a, b, maxX));
  output = clipEdge(output, (p) => p[1] >= minY, (a, b) => ixY(a, b, minY));
  output = clipEdge(output, (p) => p[1] <= maxY, (a, b) => ixY(a, b, maxY));

  return output.length >= 3 ? closeRing(output) : [];
}

/** Clip a polygon (outer + holes) to a WGS84 bounding box. */
export function clipPolygonToBBox(polygon: Polygon, bbox: BBox): Polygon | null {
  if (polygon.length === 0) return null;
  const outer = clipRingToBBox(polygon[0]!, bbox);
  if (outer.length < 4) return null;
  const holes: Ring[] = [];
  for (let i = 1; i < polygon.length; i++) {
    const h = clipRingToBBox(polygon[i]!, bbox);
    if (h.length >= 4) holes.push(h);
  }
  return normalizePolygonWinding([outer, ...holes]);
}

/** Build a rectangular Polygon from a BBox. */
export function bboxToPolygon(bbox: BBox): Polygon {
  const [minX, minY, maxX, maxY] = bbox;
  return [
    [
      [minX, minY],
      [maxX, minY],
      [maxX, maxY],
      [minX, maxY],
      [minX, minY],
    ],
  ];
}
