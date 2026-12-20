/**
 * Shared client-side cache for Kharta's verified offline GeoJSON & RGPH 2024 packs.
 * Fetched once per session over same-origin /data/* and /intel/* and shared across all views.
 * Failed promises clear their cache slot so callers can retry cleanly.
 */

export interface GeoFeature {
  readonly type: "Feature";
  readonly properties: Record<string, unknown>;
  readonly geometry: {
    readonly type: "Polygon" | "MultiPolygon";
    readonly coordinates: number[][][] | number[][][][];
  };
}

export interface GeoCollection {
  readonly type: "FeatureCollection";
  readonly features: readonly GeoFeature[];
}

export interface RegionIntelRow {
  readonly code: string;
  readonly name: { readonly fr: string; readonly ar: string };
  readonly population2024: number;
  readonly population2014: number;
  readonly growthPct: number;
  readonly unemploymentRate: number | null;
  readonly illiteracyRate10Plus: number | null;
  readonly activityRate?: number | null;
  readonly householdsTotal?: number | null;
  readonly localLanguages: Record<string, number>;
  readonly economy: {
    readonly businesses: number;
    readonly jobs: number;
    readonly founded2020Plus: number;
    readonly sector: Record<string, number>;
  };
  readonly housing: { readonly dwellingsTotal: number; readonly deficitRate: number };
}

export interface ProvinceIntelRow {
  readonly code: string;
  readonly name: { readonly fr: string; readonly ar: string };
  readonly population2024: number | null;
  readonly unemploymentRate: number | null;
  readonly illiteracyRate10Plus: number | null;
  readonly higherEdPct: number | null;
  readonly businesses: number;
  readonly jobs: number;
  readonly dwellingsTotal: number;
}

export interface CommuneIntelRow {
  readonly code: string;
  readonly name: { readonly fr: string; readonly ar: string };
  readonly businesses: number;
  readonly jobs: number;
  readonly founded2020Plus: number;
  readonly industry: number;
  readonly commerce: number;
  readonly services: number;
  readonly dwellings: number;
}

interface RawProvinceEco {
  readonly code: string;
  readonly name: { readonly fr: string; readonly ar: string };
  readonly businesses?: number;
  readonly jobs?: number;
  readonly dwellingsTotal?: number;
}

interface RawProvinceInd {
  readonly code: string;
  readonly name: { readonly fr: string; readonly ar: string };
  readonly population2024?: number;
  readonly unemploymentRate?: number | null;
  readonly illiteracyRate10Plus?: number | null;
  readonly higherEdPct?: number | null;
}

let regionsGeoP: Promise<GeoCollection> | null = null;
let regionsIntelP: Promise<readonly RegionIntelRow[]> | null = null;
let provincesIntelP: Promise<readonly ProvinceIntelRow[]> | null = null;
let communesIntelP: Promise<readonly CommuneIntelRow[]> | null = null;

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  return (await res.json()) as T;
}

export function getRegionsGeo(): Promise<GeoCollection> {
  if (!regionsGeoP) {
    regionsGeoP = fetchJson<GeoCollection>("/data/regions.geojson").catch((err) => {
      regionsGeoP = null;
      throw err;
    });
  }
  return regionsGeoP;
}

export function getRegionsIntel(): Promise<readonly RegionIntelRow[]> {
  if (!regionsIntelP) {
    regionsIntelP = fetchJson<readonly RegionIntelRow[]>("/intel/regions-intel.json").catch((err) => {
      regionsIntelP = null;
      throw err;
    });
  }
  return regionsIntelP;
}

export function getProvincesIntel(): Promise<readonly ProvinceIntelRow[]> {
  if (!provincesIntelP) {
    provincesIntelP = Promise.all([
      fetchJson<readonly RawProvinceEco[]>("/intel/provinces-intel.json"),
      fetchJson<readonly RawProvinceInd[]>("/intel/provinces-indicators.json"),
    ])
      .then(([eco, ind]) => {
        const indByCode = new Map(ind.map((row) => [row.code, row]));
        const seen = new Set<string>();
        const merged: ProvinceIntelRow[] = eco.map((e) => {
          seen.add(e.code);
          const i = indByCode.get(e.code);
          return {
            code: e.code,
            name: e.name,
            population2024: i?.population2024 ?? null,
            unemploymentRate: i?.unemploymentRate ?? null,
            illiteracyRate10Plus: i?.illiteracyRate10Plus ?? null,
            higherEdPct: i?.higherEdPct ?? null,
            businesses: e.businesses ?? 0,
            jobs: e.jobs ?? 0,
            dwellingsTotal: e.dwellingsTotal ?? 0,
          };
        });
        for (const i of ind) {
          if (seen.has(i.code)) continue;
          merged.push({
            code: i.code,
            name: i.name,
            population2024: i.population2024 ?? null,
            unemploymentRate: i.unemploymentRate ?? null,
            illiteracyRate10Plus: i.illiteracyRate10Plus ?? null,
            higherEdPct: i.higherEdPct ?? null,
            businesses: 0,
            jobs: 0,
            dwellingsTotal: 0,
          });
        }
        return merged;
      })
      .catch((err) => {
        provincesIntelP = null;
        throw err;
      });
  }
  return provincesIntelP;
}

export function getCommunesIntel(): Promise<readonly CommuneIntelRow[]> {
  if (!communesIntelP) {
    communesIntelP = fetchJson<readonly CommuneIntelRow[]>("/intel/communes-intel.json").catch((err) => {
      communesIntelP = null;
      throw err;
    });
  }
  return communesIntelP;
}

/** Shared Albers/Equirectangular projection matching Morocco's verified bbox (-17.2..-0.7, 20.5..36.1). */
export function makeMoroccoProjector(width: number, height: number, pad = 26) {
  const lonMin = -17.3, lonMax = -0.7;
  const latMin = 20.4, latMax = 36.2;
  const cosLat = Math.cos((28.5 * Math.PI) / 180);
  const dataW = (lonMax - lonMin) * cosLat;
  const dataH = latMax - latMin;
  const scale = Math.min((width - pad * 2) / dataW, (height - pad * 2) / dataH);
  const offX = (width - dataW * scale) / 2;
  const offY = (height - dataH * scale) / 2;
  return {
    project: (lon: number, lat: number): [number, number] => [
      Number((offX + (lon - lonMin) * cosLat * scale).toFixed(1)),
      Number((offY + (latMax - lat) * scale).toFixed(1)),
    ],
    pathForFeature: (f: GeoFeature): string => {
      const ps = f.geometry.type === "Polygon" ? [f.geometry.coordinates as number[][][]] : (f.geometry.coordinates as number[][][][]);
      return ps
        .map((poly) =>
          poly
            .map((ring) => {
              let d = "";
              for (let i = 0; i < ring.length; i++) {
                const pt = ring[i]!;
                const [x, y] = [
                  (offX + (pt[0]! - lonMin) * cosLat * scale).toFixed(1),
                  (offY + (latMax - pt[1]!) * scale).toFixed(1),
                ];
                d += i === 0 ? `M${x},${y}` : `L${x},${y}`;
              }
              return `${d}Z`;
            })
            .join("")
        )
        .join("");
    },
  };
}

export const MOROCCO_HUB_COORDS: Readonly<Record<string, { readonly name: string; readonly lon: number; readonly lat: number; readonly regionCode: string }>> = {
  tanger: { name: "Tanger", lon: -5.8327, lat: 35.7595, regionCode: "01" },
  oujda: { name: "Oujda", lon: -1.9086, lat: 34.6814, regionCode: "02" },
  fes: { name: "Fès", lon: -4.9998, lat: 34.0331, regionCode: "03" },
  rabat: { name: "Rabat", lon: -6.8498, lat: 34.0209, regionCode: "04" },
  "beni mellal": { name: "Béni Mellal", lon: -6.3498, lat: 32.3373, regionCode: "05" },
  casablanca: { name: "Casablanca", lon: -7.5898, lat: 33.5731, regionCode: "06" },
  marrakech: { name: "Marrakech", lon: -7.9811, lat: 31.6295, regionCode: "07" },
  errachidia: { name: "Errachidia", lon: -4.4266, lat: 31.9314, regionCode: "08" },
  ouarzazate: { name: "Ouarzazate", lon: -6.9063, lat: 30.9189, regionCode: "08" },
  agadir: { name: "Agadir", lon: -9.5981, lat: 30.4278, regionCode: "09" },
  guelmim: { name: "Guelmim", lon: -10.0574, lat: 28.987, regionCode: "10" },
  laayoune: { name: "Laâyoune", lon: -13.2033, lat: 27.1536, regionCode: "11" },
  dakhla: { name: "Dakhla", lon: -15.9399, lat: 23.7152, regionCode: "12" },
};
