import { toDeg, toRad, WGS84_A, WGS84_F } from "./geodesy.js";
import type { LngLat, MerchichZone, Point2D, Projection, ProjectionId } from "./types.js";

/**
 * Clarke 1880 (IGN) ellipsoid used by Morocco's Merchich datum (EPSG:4261).
 */
const CLARKE_A = 6378249.2;
const CLARKE_INV_F = 293.466021;
const CLARKE_F = 1 / CLARKE_INV_F;
const CLARKE_E2 = 2 * CLARKE_F - CLARKE_F * CLARKE_F;
const CLARKE_E = Math.sqrt(CLARKE_E2);

const WGS84_E2 = 2 * WGS84_F - WGS84_F * WGS84_F;

/** EPSG Transformation 1166: Merchich -> WGS84 geocentric translations (meters). */
const MERCHICH_TO_WGS84 = { dx: 31, dy: 146, dz: 47 } as const;

interface LccParams {
  epsg: MerchichZone;
  name: string;
  lat0Deg: number;
  lon0Deg: number;
  k0: number;
  falseEasting: number;
  falseNorthing: number;
}

/**
 * Verified EPSG Lambert Conformal Conic (1SP) parameters for Morocco Merchich zones.
 * Note: EPSG:26193 (legacy Sahara) is superseded by EPSG:26194 (Sahara Nord) and EPSG:26195 (Sahara Sud).
 */
export const MERCHICH_ZONES: Record<MerchichZone, LccParams> = {
  26191: {
    epsg: 26191,
    name: "Merchich / Nord Maroc (Zone I)",
    lat0Deg: 33.3,
    lon0Deg: -5.4,
    k0: 0.999625769,
    falseEasting: 500000.0,
    falseNorthing: 300000.0,
  },
  26192: {
    epsg: 26192,
    name: "Merchich / Sud Maroc (Zone II)",
    lat0Deg: 29.7,
    lon0Deg: -5.4,
    k0: 0.999615596,
    falseEasting: 500000.0,
    falseNorthing: 300000.0,
  },
  26194: {
    epsg: 26194,
    name: "Merchich / Sahara Nord (Zone III)",
    lat0Deg: 26.1,
    lon0Deg: -5.4,
    k0: 0.9996,
    falseEasting: 1200000.0,
    falseNorthing: 400000.0,
  },
  26195: {
    epsg: 26195,
    name: "Merchich / Sahara Sud (Zone IV)",
    lat0Deg: 22.5,
    lon0Deg: -5.4,
    k0: 0.999616437,
    falseEasting: 1500000.0,
    falseNorthing: 400000.0,
  },
};

/** Detect the appropriate Moroccan Merchich Lambert zone from a WGS84 latitude. */
export function detectMerchichZone(latDeg: number): MerchichZone {
  if (latDeg >= 31.5) return 26191; // >= 35 grads
  if (latDeg >= 27.9) return 26192; // >= 31 grads
  if (latDeg >= 24.3) return 26194; // >= 27 grads
  return 26195;
}

function geodeticToGeocentric(
  latRad: number,
  lonRad: number,
  a: number,
  e2: number
): [number, number, number] {
  const sinLat = Math.sin(latRad);
  const cosLat = Math.cos(latRad);
  const N = a / Math.sqrt(1 - e2 * sinLat * sinLat);
  return [
    N * cosLat * Math.cos(lonRad),
    N * cosLat * Math.sin(lonRad),
    N * (1 - e2) * sinLat,
  ];
}

function geocentricToGeodetic(
  x: number,
  y: number,
  z: number,
  a: number,
  e2: number
): [number, number] {
  const lon = Math.atan2(y, x);
  const p = Math.sqrt(x * x + y * y);
  let lat = Math.atan2(z, p * (1 - e2));
  for (let i = 0; i < 8; i++) {
    const sinLat = Math.sin(lat);
    const N = a / Math.sqrt(1 - e2 * sinLat * sinLat);
    const next = Math.atan2(z + e2 * N * sinLat, p);
    if (Math.abs(next - lat) < 1e-13) {
      lat = next;
      break;
    }
    lat = next;
  }
  return [lat, lon];
}

export function wgs84ToMerchichGeodetic(coord: LngLat): LngLat {
  const [x, y, z] = geodeticToGeocentric(toRad(coord[1]), toRad(coord[0]), WGS84_A, WGS84_E2);
  const [lat, lon] = geocentricToGeodetic(
    x - MERCHICH_TO_WGS84.dx,
    y - MERCHICH_TO_WGS84.dy,
    z - MERCHICH_TO_WGS84.dz,
    CLARKE_A,
    CLARKE_E2
  );
  return [toDeg(lon), toDeg(lat)];
}

export function merchichGeodeticToWgs84(coord: LngLat): LngLat {
  const [x, y, z] = geodeticToGeocentric(toRad(coord[1]), toRad(coord[0]), CLARKE_A, CLARKE_E2);
  const [lat, lon] = geocentricToGeodetic(
    x + MERCHICH_TO_WGS84.dx,
    y + MERCHICH_TO_WGS84.dy,
    z + MERCHICH_TO_WGS84.dz,
    WGS84_A,
    WGS84_E2
  );
  return [toDeg(lon), toDeg(lat)];
}

function lccT(phi: number, e: number): number {
  const sinPhi = Math.sin(phi);
  return (
    Math.tan(Math.PI / 4 - phi / 2) /
    Math.pow((1 - e * sinPhi) / (1 + e * sinPhi), e / 2)
  );
}

/**
 * Create a Morocco Merchich Lambert Conformal Conic (1SP) projection with full datum shift.
 */
export function createMerchichProjection(zone: MerchichZone): Projection {
  const p = MERCHICH_ZONES[zone];
  const phi0 = toRad(p.lat0Deg);
  const lam0 = toRad(p.lon0Deg);
  const n = Math.sin(phi0);
  const sinPhi0 = Math.sin(phi0);
  const m0 = Math.cos(phi0) / Math.sqrt(1 - CLARKE_E2 * sinPhi0 * sinPhi0);
  const t0 = lccT(phi0, CLARKE_E);
  const F = (m0 / (n * Math.pow(t0, n))) * p.k0;
  const rho0 = CLARKE_A * F * Math.pow(t0, n);

  const id = `epsg:${zone}` as ProjectionId;

  return {
    id,
    project(coord: LngLat): Point2D {
      const mCoord = wgs84ToMerchichGeodetic(coord);
      const phi = toRad(mCoord[1]);
      const lam = toRad(mCoord[0]);
      const t = lccT(phi, CLARKE_E);
      const rho = CLARKE_A * F * Math.pow(t, n);
      const theta = n * (lam - lam0);
      const x = p.falseEasting + rho * Math.sin(theta);
      const y = p.falseNorthing + rho0 - rho * Math.cos(theta);
      return [x, y];
    },
    unproject(point: Point2D): LngLat {
      const dx = point[0] - p.falseEasting;
      const dy = rho0 - (point[1] - p.falseNorthing);
      const rho = Math.sign(n) * Math.sqrt(dx * dx + dy * dy);
      const theta = Math.atan2(dx, dy);
      const lam = theta / n + lam0;
      const t = Math.pow(rho / (CLARKE_A * F), 1 / n);
      let phi = Math.PI / 2 - 2 * Math.atan(t);
      for (let i = 0; i < 12; i++) {
        const s = CLARKE_E * Math.sin(phi);
        const next = Math.PI / 2 - 2 * Math.atan(t * Math.pow((1 - s) / (1 + s), CLARKE_E / 2));
        if (Math.abs(next - phi) < 1e-13) {
          phi = next;
          break;
        }
        phi = next;
      }
      return merchichGeodeticToWgs84([toDeg(lam), toDeg(phi)]);
    },
  };
}

/** Web Mercator (EPSG:3857) projection returning meters. */
export function createMercatorProjection(): Projection {
  const MAX_LAT = 85.0511287798;
  return {
    id: "mercator",
    project(coord: LngLat): Point2D {
      const clampedLat = Math.max(-MAX_LAT, Math.min(MAX_LAT, coord[1]));
      const x = WGS84_A * toRad(coord[0]);
      const y = WGS84_A * Math.log(Math.tan(Math.PI / 4 + toRad(clampedLat) / 2));
      return [x, y];
    },
    unproject(point: Point2D): LngLat {
      const lon = toDeg(point[0] / WGS84_A);
      const lat = toDeg(2 * Math.atan(Math.exp(point[1] / WGS84_A)) - Math.PI / 2);
      return [lon, lat];
    },
  };
}

/** Equirectangular projection centered on Morocco's mean latitude (28.5°N). */
export function createEquirectangularProjection(refLatDeg = 28.5): Projection {
  const cosRef = Math.cos(toRad(refLatDeg));
  return {
    id: "equirectangular",
    project(coord: LngLat): Point2D {
      return [coord[0] * cosRef, -coord[1]];
    },
    unproject(point: Point2D): LngLat {
      return [point[0] / cosRef, -point[1]];
    },
  };
}

/**
 * Albers Equal-Area Conic tuned specifically for Morocco (20.7°N–36.0°N, -17.1°W–-1.0°W).
 * Preserves true relative area between northern prefectures and southern regions.
 */
export function createAlbersMoroccoProjection(): Projection {
  const phi1 = toRad(23.5);
  const phi2 = toRad(33.5);
  const phi0 = toRad(28.5);
  const lam0 = toRad(-8.5);

  const n = 0.5 * (Math.sin(phi1) + Math.sin(phi2));
  const C = Math.cos(phi1) * Math.cos(phi1) + 2 * n * Math.sin(phi1);
  const rho0 = Math.sqrt(C - 2 * n * Math.sin(phi0)) / n;

  return {
    id: "albers-morocco",
    project(coord: LngLat): Point2D {
      const phi = toRad(coord[1]);
      const theta = n * (toRad(coord[0]) - lam0);
      const rho = Math.sqrt(Math.max(0, C - 2 * n * Math.sin(phi))) / n;
      const x = rho * Math.sin(theta) * WGS84_A;
      const y = -(rho0 - rho * Math.cos(theta)) * WGS84_A;
      return [x, y];
    },
    unproject(point: Point2D): LngLat {
      const x = point[0] / WGS84_A;
      const y = rho0 + point[1] / WGS84_A;
      const rho = Math.sqrt(x * x + y * y);
      const theta = Math.atan2(x, y);
      const sinPhi = Math.max(-1, Math.min(1, (C - rho * rho * n * n) / (2 * n)));
      return [toDeg(lam0 + theta / n), toDeg(Math.asin(sinPhi))];
    },
  };
}

export function getProjection(id: ProjectionId): Projection {
  switch (id) {
    case "equirectangular":
      return createEquirectangularProjection();
    case "mercator":
      return createMercatorProjection();
    case "albers-morocco":
      return createAlbersMoroccoProjection();
    case "epsg:26191":
      return createMerchichProjection(26191);
    case "epsg:26192":
      return createMerchichProjection(26192);
    case "epsg:26194":
      return createMerchichProjection(26194);
    case "epsg:26195":
      return createMerchichProjection(26195);
  }
}
