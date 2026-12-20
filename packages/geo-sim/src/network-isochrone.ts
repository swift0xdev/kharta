/**
 * Approximate Radial Isochrone Polygon Generator & Spatial Accessibility Equity Gini Index.
 */

export interface IsochroneRingGeoJson {
  readonly type: "Feature";
  readonly properties: { readonly minutes: number; readonly centerLon: number; readonly centerLat: number; readonly avgSpeedKmh: number; readonly radiusKm: number };
  readonly geometry: { readonly type: "Polygon"; readonly coordinates: readonly (readonly [number, number][])[] };
}

/**
 * Generate a closed approximate geodesic circle polygon for a given travel-time budget.
 */
export function buildIsochroneRing(
  centerLon: number,
  centerLat: number,
  minutes: number,
  avgSpeedKmh = 80,
  vertices = 32
): IsochroneRingGeoJson {
  const radiusKm = Math.max(1, (Math.max(1, minutes) / 60) * Math.max(5, avgSpeedKmh));
  const latDegPerKm = 1 / 111.32;
  const lonDegPerKm = 1 / (111.32 * Math.max(0.2, Math.cos((centerLat * Math.PI) / 180)));
  const ring: [number, number][] = [];
  for (let i = 0; i <= vertices; i++) {
    const theta = (i / vertices) * Math.PI * 2;
    const lon = centerLon + Math.cos(theta) * radiusKm * lonDegPerKm;
    const lat = centerLat + Math.sin(theta) * radiusKm * latDegPerKm;
    ring.push([Math.round(lon * 10000) / 10000, Math.round(lat * 10000) / 10000]);
  }
  return {
    type: "Feature",
    properties: {
      minutes,
      centerLon,
      centerLat,
      avgSpeedKmh,
      radiusKm: Math.round(radiusKm * 10) / 10,
    },
    geometry: { type: "Polygon", coordinates: [ring] },
  };
}

/**
 * Compute concentric monotonic travel-time rings as a GeoJSON FeatureCollection.
 */
export function buildIsochroneSeries(
  centerLon: number,
  centerLat: number,
  bucketsMin: readonly number[] = [30, 60, 120, 180],
  avgSpeedKmh = 85
): {
  readonly type: "FeatureCollection";
  readonly features: readonly IsochroneRingGeoJson[];
} {
  const sorted = [...new Set(bucketsMin.map((m) => Math.max(1, m)))].sort((a, b) => a - b);
  return {
    type: "FeatureCollection",
    features: sorted.map((m) => buildIsochroneRing(centerLon, centerLat, m, avgSpeedKmh)),
  };
}

/**
 * Compute Gini coefficient (0 = perfectly equal, 1 = maximal inequality) for spatial access distances.
 */
export function computeAccessGini(values: readonly number[]): number {
  const clean = values.filter((v) => Number.isFinite(v) && v >= 0).sort((a, b) => a - b);
  const n = clean.length;
  if (n === 0) return 0;
  const sum = clean.reduce((a, b) => a + b, 0);
  if (sum === 0) return 0;
  let num = 0;
  for (let i = 0; i < n; i++) {
    num += (2 * (i + 1) - n - 1) * clean[i]!;
  }
  return Math.round((num / (n * sum)) * 10000) / 10000;
}
