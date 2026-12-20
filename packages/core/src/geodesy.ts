import type { LngLat, MultiPolygon, Polygon, Ring } from "./types.js";

/** WGS84 ellipsoid constants. */
export const WGS84_A = 6378137.0;
export const WGS84_F = 1 / 298.257223563;
export const WGS84_B = WGS84_A * (1 - WGS84_F);
export const EARTH_MEAN_RADIUS_M = 6371008.8;

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export function toRad(deg: number): number {
  return deg * DEG_TO_RAD;
}

export function toDeg(rad: number): number {
  return rad * RAD_TO_DEG;
}

/** Fast spherical great-circle distance in kilometers (Haversine formula). */
export function haversineKm(a: LngLat, b: LngLat): number {
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const dLat = lat2 - lat1;
  const dLon = toRad(b[0] - a[0]);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
  return (EARTH_MEAN_RADIUS_M * c) / 1000;
}

/** Initial forward bearing from `a` to `b` in degrees [0, 360). */
export function bearingDeg(a: LngLat, b: LngLat): number {
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const dLon = toRad(b[0] - a[0]);
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export interface VincentyResult {
  distanceMeters: number;
  initialBearingDeg: number;
  finalBearingDeg: number;
}

/**
 * High-precision ellipsoidal distance and bearings using Vincenty's inverse formula on WGS84.
 * Falls back cleanly to Haversine for nearly antipodal edge cases.
 */
export function vincentyInverse(a: LngLat, b: LngLat): VincentyResult {
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const L = toRad(b[0] - a[0]);

  if (Math.abs(lat1 - lat2) < 1e-12 && Math.abs(L) < 1e-12) {
    return { distanceMeters: 0, initialBearingDeg: 0, finalBearingDeg: 0 };
  }

  const U1 = Math.atan((1 - WGS84_F) * Math.tan(lat1));
  const U2 = Math.atan((1 - WGS84_F) * Math.tan(lat2));
  const sinU1 = Math.sin(U1);
  const cosU1 = Math.cos(U1);
  const sinU2 = Math.sin(U2);
  const cosU2 = Math.cos(U2);

  let lambda = L;
  let lambdaP = 2 * Math.PI;
  let sinSigma = 0;
  let cosSigma = 0;
  let sigma = 0;
  let sinAlpha = 0;
  let cosSqAlpha = 0;
  let cos2SigmaM = 0;
  let iter = 0;

  while (Math.abs(lambda - lambdaP) > 1e-12 && iter < 200) {
    const sinLambda = Math.sin(lambda);
    const cosLambda = Math.cos(lambda);
    const t1 = cosU2 * sinLambda;
    const t2 = cosU1 * sinU2 - sinU1 * cosU2 * cosLambda;
    sinSigma = Math.sqrt(t1 * t1 + t2 * t2);
    if (sinSigma === 0) {
      return { distanceMeters: 0, initialBearingDeg: 0, finalBearingDeg: 0 };
    }
    cosSigma = sinU1 * sinU2 + cosU1 * cosU2 * cosLambda;
    sigma = Math.atan2(sinSigma, cosSigma);
    sinAlpha = (cosU1 * cosU2 * sinLambda) / sinSigma;
    cosSqAlpha = 1 - sinAlpha * sinAlpha;
    cos2SigmaM = cosSqAlpha === 0 ? 0 : cosSigma - (2 * sinU1 * sinU2) / cosSqAlpha;
    const C = (WGS84_F / 16) * cosSqAlpha * (4 + WGS84_F * (4 - 3 * cosSqAlpha));
    lambdaP = lambda;
    lambda =
      L +
      (1 - C) *
        WGS84_F *
        sinAlpha *
        (sigma +
          C *
            sinSigma *
            (cos2SigmaM + C * cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM)));
    iter++;
  }

  if (iter >= 200) {
    const brg = bearingDeg(a, b);
    return {
      distanceMeters: haversineKm(a, b) * 1000,
      initialBearingDeg: brg,
      finalBearingDeg: (brg + 180) % 360,
    };
  }

  const uSq = (cosSqAlpha * (WGS84_A * WGS84_A - WGS84_B * WGS84_B)) / (WGS84_B * WGS84_B);
  const A = 1 + (uSq / 16384) * (4096 + uSq * (-768 + uSq * (320 - 175 * uSq)));
  const B = (uSq / 1024) * (256 + uSq * (-128 + uSq * (74 - 47 * uSq)));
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

  const s = WGS84_B * A * (sigma - deltaSigma);
  const sinLambda = Math.sin(lambda);
  const cosLambda = Math.cos(lambda);
  const fwdAz =
    (toDeg(Math.atan2(cosU2 * sinLambda, cosU1 * sinU2 - sinU1 * cosU2 * cosLambda)) + 360) %
    360;
  const revAz =
    (toDeg(Math.atan2(cosU1 * sinLambda, -sinU1 * cosU2 + cosU1 * sinU2 * cosLambda)) + 360) %
    360;

  return {
    distanceMeters: s,
    initialBearingDeg: fwdAz,
    finalBearingDeg: revAz,
  };
}

/**
 * Sample points along the great-circle path between `a` and `b` for smooth 2D/3D arcs.
 */
export function greatCircleArc(a: LngLat, b: LngLat, segments = 32): LngLat[] {
  if (segments < 1) return [a, b];
  const lat1 = toRad(a[1]);
  const lon1 = toRad(a[0]);
  const lat2 = toRad(b[1]);
  const lon2 = toRad(b[0]);

  const x1 = Math.cos(lat1) * Math.cos(lon1);
  const y1 = Math.cos(lat1) * Math.sin(lon1);
  const z1 = Math.sin(lat1);
  const x2 = Math.cos(lat2) * Math.cos(lon2);
  const y2 = Math.cos(lat2) * Math.sin(lon2);
  const z2 = Math.sin(lat2);

  const dot = Math.max(-1, Math.min(1, x1 * x2 + y1 * y2 + z1 * z2));
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);

  const pts: LngLat[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    let x: number;
    let y: number;
    let z: number;
    if (sinOmega < 1e-8) {
      x = x1 + (x2 - x1) * t;
      y = y1 + (y2 - y1) * t;
      z = z1 + (z2 - z1) * t;
    } else {
      const k1 = Math.sin((1 - t) * omega) / sinOmega;
      const k2 = Math.sin(t * omega) / sinOmega;
      x = k1 * x1 + k2 * x2;
      y = k1 * y1 + k2 * y2;
      z = k1 * z1 + k2 * z2;
    }
    const lat = toDeg(Math.atan2(z, Math.sqrt(x * x + y * y)));
    const lon = toDeg(Math.atan2(y, x));
    pts.push([lon, lat]);
  }
  return pts;
}

/** Spherical excess ring area in km² (GeoJSON / Chamberlain-Duquette formula). */
export function ringAreaKm2(ring: Ring): number {
  const n = ring.length;
  if (n < 4) return 0;
  let total = 0;
  for (let i = 0; i < n - 1; i++) {
    const p1 = ring[i]!;
    const p2 = ring[i + 1]!;
    total += toRad(p2[0] - p1[0]) * (2 + Math.sin(toRad(p1[1])) + Math.sin(toRad(p2[1])));
  }
  const areaM2 = Math.abs((total * EARTH_MEAN_RADIUS_M * EARTH_MEAN_RADIUS_M) / 2);
  return areaM2 / 1_000_000;
}

export function polygonAreaKm2(polygon: Polygon): number {
  if (polygon.length === 0) return 0;
  let area = ringAreaKm2(polygon[0]!);
  for (let i = 1; i < polygon.length; i++) {
    area -= ringAreaKm2(polygon[i]!);
  }
  return Math.max(0, area);
}

export function multiPolygonAreaKm2(mp: MultiPolygon): number {
  let total = 0;
  for (let i = 0; i < mp.length; i++) {
    total += polygonAreaKm2(mp[i]!);
  }
  return total;
}
