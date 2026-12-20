import {
  MOROCCO_AIRPORTS,
  MOROCCO_CITY_PROFILES,
  MOROCCO_PORTS,
  MOROCCO_RAIL_STATIONS,
  type AirportEntry,
  type CityDetailProfile,
  type PortEntry,
  type RailStationEntry,
} from "@kharta/ma-directory";

export interface MerchichZoneInfo {
  readonly epsg: 26191 | 26192 | 26194 | 26195;
  readonly name: string;
  readonly labelFr: string;
  readonly coverage: string;
  readonly latMin: number;
  readonly latMax: number;
}

export const MERCHICH_ZONES: readonly MerchichZoneInfo[] = [
  {
    epsg: 26191,
    name: "Merchich / Nord Maroc",
    labelFr: "Zone I — Nord Maroc (Lambert Conformal Conic)",
    coverage: "Tanger, Tétouan, Oujda, Fès, Meknès, Rabat, Casablanca, El Jadida, Khouribga, Béni Mellal",
    latMin: 32.0,
    latMax: 36.2,
  },
  {
    epsg: 26192,
    name: "Merchich / Sud Maroc",
    labelFr: "Zone II — Sud Maroc (Lambert Conformal Conic)",
    coverage: "Safi, Marrakech, Essaouira, Ouarzazate, Errachidia, Agadir, Taroudannt, Tiznit, Guelmim",
    latMin: 28.65,
    latMax: 32.0,
  },
  {
    epsg: 26194,
    name: "Merchich / Sahara Nord",
    labelFr: "Zone III — Sahara Nord (Lambert Conformal Conic)",
    coverage: "Tan-Tan, Laâyoune, Boujdour, Es-Semara",
    latMin: 24.8,
    latMax: 28.65,
  },
  {
    epsg: 26195,
    name: "Merchich / Sahara Sud",
    labelFr: "Zone IV — Sahara Sud (Lambert Conformal Conic)",
    coverage: "Dakhla, Oued Ed-Dahab, Aousserd, Lagouira",
    latMin: 20.5,
    latMax: 24.8,
  },
];

const EARTH_RADIUS_KM = 6371.0088;

export function haversineKm(lon1: number, lat1: number, lon2: number, lat2: number): number {
  const toRad = Math.PI / 180;
  const dLat = (lat2 - lat1) * toRad;
  const dLon = (lon2 - lon1) * toRad;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  return EARTH_RADIUS_KM * c;
}

export function isInsideMoroccoBounds(lon: number, lat: number): boolean {
  return lat >= 20.5 && lat <= 36.2 && lon >= -17.3 && lon <= -0.8;
}

export function detectMerchichZone(lat: number): MerchichZoneInfo {
  if (lat >= 32.0) return MERCHICH_ZONES[0]!;
  if (lat >= 28.65) return MERCHICH_ZONES[1]!;
  if (lat >= 24.8) return MERCHICH_ZONES[2]!;
  return MERCHICH_ZONES[3]!;
}

/**
 * Accepts two numbers and determines whether they were provided as `lat,lon` or `lon,lat`
 * using Moroccan geographic envelope heuristics (lat ~20.5..36.2, lon ~-17.3..-0.8).
 */
export function normalizeMoroccoCoordPair(a: number, b: number): { lon: number; lat: number; swapped: boolean; insideMorocco: boolean } {
  const asLatLon = isInsideMoroccoBounds(b, a);
  const asLonLat = isInsideMoroccoBounds(a, b);
  if (asLatLon && !asLonLat) {
    return { lon: b, lat: a, swapped: false, insideMorocco: true };
  }
  if (asLonLat && !asLatLon) {
    return { lon: a, lat: b, swapped: true, insideMorocco: true };
  }
  if (Math.abs(a) <= 90 && Math.abs(b) <= 180) {
    return { lon: b, lat: a, swapped: false, insideMorocco: asLatLon };
  }
  return { lon: a, lat: b, swapped: true, insideMorocco: false };
}

export interface NearestInfrastructure {
  readonly city: { readonly entry: CityDetailProfile; readonly km: number } | null;
  readonly airport: { readonly entry: AirportEntry; readonly km: number } | null;
  readonly port: { readonly entry: PortEntry; readonly km: number } | null;
  readonly station: { readonly entry: RailStationEntry; readonly km: number } | null;
  readonly merchichZone: MerchichZoneInfo;
}

function findNearest<T extends { readonly lon: number; readonly lat: number }>(
  items: readonly T[],
  lon: number,
  lat: number
): { entry: T; km: number } | null {
  let best: T | null = null;
  let bestKm = Infinity;
  for (const item of items) {
    const d = haversineKm(lon, lat, item.lon, item.lat);
    if (d < bestKm) {
      bestKm = d;
      best = item;
    }
  }
  return best ? { entry: best, km: Number(bestKm.toFixed(1)) } : null;
}

export function resolveNearestInfrastructure(lon: number, lat: number): NearestInfrastructure {
  return {
    city: findNearest(MOROCCO_CITY_PROFILES, lon, lat),
    airport: findNearest(MOROCCO_AIRPORTS, lon, lat),
    port: findNearest(MOROCCO_PORTS, lon, lat),
    station: findNearest(MOROCCO_RAIL_STATIONS, lon, lat),
    merchichZone: detectMerchichZone(lat),
  };
}

export function formatDms(deg: number, isLat: boolean): string {
  const dir = isLat ? (deg >= 0 ? "N" : "S") : deg >= 0 ? "E" : "W";
  const abs = Math.abs(deg);
  const d = Math.floor(abs);
  const mFull = (abs - d) * 60;
  const m = Math.floor(mFull);
  const s = (mFull - m) * 60;
  return `${d}°${String(m).padStart(2, "0")}'${s.toFixed(2).padStart(5, "0")}" ${dir}`;
}
