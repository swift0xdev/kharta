import {
  bearingDeg,
  EARTH_MEAN_RADIUS_M,
  haversineKm,
  toDeg,
  toRad,
  WGS84_A,
  WGS84_B,
  WGS84_F,
  type BBox,
  type LngLat,
  type MultiPolygon,
  type Ring,
} from "@kharta/core";

export interface VincentyDirectResult {
  destination: LngLat;
  finalBearingDeg: number;
}

/**
 * Exact WGS84 Vincenty direct formula: given origin, initial bearing (deg),
 * and distance (meters), return the destination coordinate and final bearing.
 */
export function vincentyDirect(
  origin: LngLat,
  bearingDegrees: number,
  distanceMeters: number
): VincentyDirectResult {
  if (distanceMeters === 0) {
    return { destination: [origin[0], origin[1]], finalBearingDeg: bearingDegrees % 360 };
  }

  const phi1 = toRad(origin[1]);
  const lam1 = toRad(origin[0]);
  const alpha1 = toRad(bearingDegrees);
  const sinAlpha1 = Math.sin(alpha1);
  const cosAlpha1 = Math.cos(alpha1);

  const tanU1 = (1 - WGS84_F) * Math.tan(phi1);
  const cosU1 = 1 / Math.sqrt(1 + tanU1 * tanU1);
  const sinU1 = tanU1 * cosU1;
  const sigma1 = Math.atan2(tanU1, cosAlpha1);
  const sinAlpha = cosU1 * sinAlpha1;
  const cosSqAlpha = 1 - sinAlpha * sinAlpha;
  const uSq = (cosSqAlpha * (WGS84_A * WGS84_A - WGS84_B * WGS84_B)) / (WGS84_B * WGS84_B);
  const A = 1 + (uSq / 16384) * (4096 + uSq * (-768 + uSq * (320 - 175 * uSq)));
  const B = (uSq / 1024) * (256 + uSq * (-128 + uSq * (74 - 47 * uSq)));

  let sigma = distanceMeters / (WGS84_B * A);
  let sigmaP = 2 * Math.PI;
  let cos2SigmaM = 0;
  let sinSigma = 0;
  let cosSigma = 0;
  let iter = 0;

  while (Math.abs(sigma - sigmaP) > 1e-12 && iter < 200) {
    cos2SigmaM = Math.cos(2 * sigma1 + sigma);
    sinSigma = Math.sin(sigma);
    cosSigma = Math.cos(sigma);
    const deltaSigma =
      B *
      sinSigma *
      (cos2SigmaM +
        (B / 4) *
          (cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM) -
            (B / 6) *
              cos2SigmaM *
              (-3 + 4 * sinSigma * sinSigma) *
              (-3 + 4 * cos2SigmaM * cos2SigmaM)));
    sigmaP = sigma;
    sigma = distanceMeters / (WGS84_B * A) + deltaSigma;
    iter++;
  }

  const tmp = sinU1 * sinSigma - cosU1 * cosSigma * cosAlpha1;
  const phi2 = Math.atan2(
    sinU1 * cosSigma + cosU1 * sinSigma * cosAlpha1,
    (1 - WGS84_F) * Math.sqrt(sinAlpha * sinAlpha + tmp * tmp)
  );
  const lambda = Math.atan2(
    sinSigma * sinAlpha1,
    cosU1 * cosSigma - sinU1 * sinSigma * cosAlpha1
  );
  const C = (WGS84_F / 16) * cosSqAlpha * (4 + WGS84_F * (4 - 3 * cosSqAlpha));
  const L =
    lambda -
    (1 - C) *
      WGS84_F *
      sinAlpha *
      (sigma +
        C * sinSigma * (cos2SigmaM + C * cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM)));

  const lam2 = lam1 + L;
  const finalAlpha = Math.atan2(sinAlpha, -tmp);
  return {
    destination: [((toDeg(lam2) + 540) % 360) - 180, toDeg(phi2)],
    finalBearingDeg: (toDeg(finalAlpha) + 360) % 360,
  };
}

/** Fast spherical destination point helper (km input). */
export function destinationKm(origin: LngLat, bearingDegrees: number, distanceKm: number): LngLat {
  return vincentyDirect(origin, bearingDegrees, distanceKm * 1000).destination;
}

/** Great-circle midpoint between two WGS84 coordinates. */
export function midpoint(a: LngLat, b: LngLat): LngLat {
  const lat1 = toRad(a[1]);
  const lon1 = toRad(a[0]);
  const lat2 = toRad(b[1]);
  const dLon = toRad(b[0] - a[0]);
  const bx = Math.cos(lat2) * Math.cos(dLon);
  const by = Math.cos(lat2) * Math.sin(dLon);
  const lat3 = Math.atan2(
    Math.sin(lat1) + Math.sin(lat2),
    Math.sqrt((Math.cos(lat1) + bx) ** 2 + by * by)
  );
  const lon3 = lon1 + Math.atan2(by, Math.cos(lat1) + bx);
  return [toDeg(lon3), toDeg(lat3)];
}

/** Total geodesic length of a polyline in km. */
export function polylineLengthKm(line: readonly LngLat[]): number {
  let sum = 0;
  for (let i = 0; i < line.length - 1; i++) {
    sum += haversineKm(line[i]!, line[i + 1]!);
  }
  return sum;
}

/** Total geodesic perimeter of a MultiPolygon in km. */
export function multiPolygonPerimeterKm(mp: MultiPolygon): number {
  let sum = 0;
  for (const poly of mp) {
    for (const ring of poly) {
      sum += polylineLengthKm(ring);
    }
  }
  return sum;
}

/** Convert bearing degrees to 16-point compass label. */
export function compassLabel(bearingDegrees: number): string {
  const dirs = [
    "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
    "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
  ];
  const idx = Math.round(((bearingDegrees % 360) + 360) % 360 / 22.5) % 16;
  return dirs[idx]!;
}

/** Equirectangular local projection distance from point `p` to segment `a–b` in km. */
export function pointToSegmentDistanceKm(p: LngLat, a: LngLat, b: LngLat): number {
  const refLat = toRad((p[1] + a[1] + b[1]) / 3);
  const cosRef = Math.cos(refLat);
  const mPerDeg = (Math.PI / 180) * EARTH_MEAN_RADIUS_M / 1000;

  const px = (p[0] - a[0]) * cosRef * mPerDeg;
  const py = (p[1] - a[1]) * mPerDeg;
  const bx = (b[0] - a[0]) * cosRef * mPerDeg;
  const by = (b[1] - a[1]) * mPerDeg;

  const lenSq = bx * bx + by * by;
  if (lenSq < 1e-12) return Math.hypot(px, py);
  const t = Math.max(0, Math.min(1, (px * bx + py * by) / lenSq));
  return Math.hypot(px - bx * t, py - by * t);
}

/** Minimum distance from a point to a polyline in km. */
export function pointToLineDistanceKm(p: LngLat, line: readonly LngLat[]): number {
  if (line.length === 0) return Infinity;
  if (line.length === 1) return haversineKm(p, line[0]!);
  let best = Infinity;
  for (let i = 0; i < line.length - 1; i++) {
    const d = pointToSegmentDistanceKm(p, line[i]!, line[i + 1]!);
    if (d < best) best = d;
  }
  return best;
}

/** Minimum distance from a point to the boundary of a ring in km. */
export function pointToRingBoundaryKm(p: LngLat, ring: Ring): number {
  return pointToLineDistanceKm(p, ring);
}

/** Compute centroid of a point cloud. */
export function pointsCentroid(points: readonly LngLat[]): LngLat {
  if (points.length === 0) return [0, 0];
  let sx = 0;
  let sy = 0;
  let sz = 0;
  for (const [lon, lat] of points) {
    const lr = toRad(lat);
    const or = toRad(lon);
    sx += Math.cos(lr) * Math.cos(or);
    sy += Math.cos(lr) * Math.sin(or);
    sz += Math.sin(lr);
  }
  sx /= points.length;
  sy /= points.length;
  sz /= points.length;
  return [toDeg(Math.atan2(sy, sx)), toDeg(Math.atan2(sz, Math.hypot(sx, sy)))];
}

/** Ritter's fast approximate minimum enclosing circle (center + radius km). */
export function boundingCircle(points: readonly LngLat[]): { center: LngLat; radiusKm: number } {
  if (points.length === 0) return { center: [0, 0], radiusKm: 0 };
  if (points.length === 1) return { center: points[0]!, radiusKm: 0 };

  const p0 = points[0]!;
  let pA = p0;
  let maxD = -1;
  for (const p of points) {
    const d = haversineKm(p0, p);
    if (d > maxD) {
      maxD = d;
      pA = p;
    }
  }
  let pB = pA;
  maxD = -1;
  for (const p of points) {
    const d = haversineKm(pA, p);
    if (d > maxD) {
      maxD = d;
      pB = p;
    }
  }

  let center = midpoint(pA, pB);
  let radiusKm = haversineKm(pA, pB) * 0.5;

  for (const p of points) {
    const d = haversineKm(center, p);
    if (d > radiusKm) {
      const shift = (d - radiusKm) * 0.5;
      const brg = bearingDeg(center, p);
      center = destinationKm(center, brg, shift);
      radiusKm = (radiusKm + d) * 0.5;
    }
  }
  return { center, radiusKm };
}

/** Expand a WGS84 bounding box uniformly by `km` in every cardinal direction. */
export function expandBBoxKm(bbox: BBox, km: number): BBox {
  const meanLat = (bbox[1] + bbox[3]) * 0.5;
  const dLat = (km / (EARTH_MEAN_RADIUS_M / 1000)) * (180 / Math.PI);
  const cosLat = Math.max(0.05, Math.cos(toRad(meanLat)));
  const dLon = dLat / cosLat;
  return [bbox[0] - dLon, bbox[1] - dLat, bbox[2] + dLon, bbox[3] + dLat];
}

/** Compute weighted geographic center (e.g. population-weighted center of Morocco). */
export function weightedCentroid(
  items: ReadonlyArray<{ coord: LngLat; weight: number }>
): LngLat {
  let sx = 0;
  let sy = 0;
  let sz = 0;
  let wSum = 0;
  for (const { coord, weight } of items) {
    if (!Number.isFinite(weight) || weight <= 0) continue;
    const lr = toRad(coord[1]);
    const or = toRad(coord[0]);
    sx += Math.cos(lr) * Math.cos(or) * weight;
    sy += Math.cos(lr) * Math.sin(or) * weight;
    sz += Math.sin(lr) * weight;
    wSum += weight;
  }
  if (wSum === 0) return [0, 0];
  return [toDeg(Math.atan2(sy, sx)), toDeg(Math.atan2(sz, Math.hypot(sx, sy)))];
}

/** Compute standard distance deviation (spatial spread) in km around the centroid. */
export function standardDistanceKm(points: readonly LngLat[]): number {
  if (points.length === 0) return 0;
  const c = pointsCentroid(points);
  let sumSq = 0;
  for (const p of points) {
    const d = haversineKm(c, p);
    sumSq += d * d;
  }
  return Math.sqrt(sumSq / points.length);
}
