import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "data");

export interface LocalizedLabel {
  fr: string;
  ar: string;
}

export interface LocalLanguages {
  darija?: number;
  tachelhit?: number;
  tamazight?: number;
  tarifit?: number;
  hassania?: number;
}

export interface RegionIntel {
  code: string;
  name: LocalizedLabel;
  population2024: number;
  population2014: number;
  growthPct: number;
  sex: { male?: number; female?: number };
  education: Record<string, number>;
  illiteracyRate10Plus: number | null;
  illiteracyRate15Plus: number | null;
  activityRate: number | null;
  unemploymentRate: number | null;
  localLanguages: LocalLanguages;
  amenities: Record<string, number>;
  householdsTotal: number | null;
  economy: {
    establishmentsTotal: number;
    businesses: number;
    jobs: number;
    founded2020Plus: number;
    sector: Record<string, number>;
    size: Record<string, number>;
  };
  housing: {
    dwellingsTotal: number;
    deficitRate: number;
    occupiedPct: number;
    vacantPct: number;
    seasonalPct: number;
    type: Record<string, number>;
  };
}

export interface ProvinceIntel {
  code: string;
  name: LocalizedLabel;
  establishmentsTotal: number;
  businesses: number;
  jobs: number;
  founded2020Plus: number;
  industry: number;
  commerce: number;
  services: number;
  dwellingsTotal: number;
  deficitRate: number;
}

export interface CrosswalkEntry {
  code2024: string;
  codeDigits2024: string;
  code2014: string;
  name2024: string;
  name2014: string;
  nameAr2024: string;
  nameAr2014: string;
  method: string;
}

export type NeighbourhoodTuple = [name: string, nameAr: string, communeCode: string, source: string];

export type RegionMetricKey =
  | "population2024"
  | "growthPct"
  | "unemploymentRate"
  | "activityRate"
  | "illiteracyRate10Plus"
  | "businesses"
  | "jobs"
  | "founded2020Plus"
  | "dwellingsTotal"
  | "deficitRate"
  | "darija"
  | "tachelhit"
  | "tamazight"
  | "tarifit"
  | "hassania"
  | "runningWater"
  | "electricity";

export function extractRegionMetric(r: RegionIntel, key: RegionMetricKey): number {
  switch (key) {
    case "population2024": return r.population2024;
    case "growthPct": return r.growthPct;
    case "unemploymentRate": return r.unemploymentRate ?? 0;
    case "activityRate": return r.activityRate ?? 0;
    case "illiteracyRate10Plus": return r.illiteracyRate10Plus ?? 0;
    case "businesses": return r.economy.businesses;
    case "jobs": return r.economy.jobs;
    case "founded2020Plus": return r.economy.founded2020Plus;
    case "dwellingsTotal": return r.housing.dwellingsTotal;
    case "deficitRate": return r.housing.deficitRate;
    case "darija": return r.localLanguages.darija ?? 0;
    case "tachelhit": return r.localLanguages.tachelhit ?? 0;
    case "tamazight": return r.localLanguages.tamazight ?? 0;
    case "tarifit": return r.localLanguages.tarifit ?? 0;
    case "hassania": return r.localLanguages.hassania ?? 0;
    case "runningWater": return r.amenities.runningWater ?? 0;
    case "electricity": return r.amenities.electricity ?? 0;
  }
}

export function buildRegionMetricMap(
  regions: readonly RegionIntel[],
  key: RegionMetricKey
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of regions) out[r.code] = extractRegionMetric(r, key);
  return out;
}

export function rankRegionsByMetric(
  regions: readonly RegionIntel[],
  key: RegionMetricKey,
  order: "desc" | "asc" = "desc"
): Array<{ rank: number; code: string; name: LocalizedLabel; value: number }> {
  const sorted = [...regions]
    .map((r) => ({ code: r.code, name: r.name, value: extractRegionMetric(r, key) }))
    .sort((a, b) => (order === "desc" ? b.value - a.value : a.value - b.value));
  return sorted.map((item, i) => ({ rank: i + 1, ...item }));
}

export function computeRegionalShare(
  regions: readonly RegionIntel[],
  key: RegionMetricKey
): Record<string, number> {
  const total = regions.reduce((s, r) => s + Math.max(0, extractRegionMetric(r, key)), 0);
  const out: Record<string, number> = {};
  for (const r of regions) {
    out[r.code] = total > 0 ? Number(((Math.max(0, extractRegionMetric(r, key)) / total) * 100).toFixed(2)) : 0;
  }
  return out;
}

export function searchNeighbourhoods(
  places: readonly NeighbourhoodTuple[],
  query: string,
  options: { communeCode?: string; limit?: number } = {}
): NeighbourhoodTuple[] {
  const q = query.trim().toLowerCase();
  const limit = options.limit ?? 20;
  if (!q) {
    return (options.communeCode ? places.filter((p) => p[2] === options.communeCode) : places).slice(0, limit);
  }
  const out: NeighbourhoodTuple[] = [];
  for (const p of places) {
    if (options.communeCode && p[2] !== options.communeCode) continue;
    if (p[0].toLowerCase().includes(q) || p[1].includes(q)) {
      out.push(p);
      if (out.length >= limit) break;
    }
  }
  return out;
}

const jsonCache = new Map<string, unknown>();
async function readCached<T>(fileName: string): Promise<T> {
  if (jsonCache.has(fileName)) return jsonCache.get(fileName) as T;
  const parsed = JSON.parse(await readFile(join(DATA_DIR, fileName), "utf8")) as T;
  jsonCache.set(fileName, parsed);
  return parsed;
}

export function loadNationalIntel(): Promise<Record<string, unknown>> {
  return readCached("national-intel.json");
}

export function loadRegionsIntel(): Promise<RegionIntel[]> {
  return readCached("regions-intel.json");
}

export function loadProvincesIntel(): Promise<ProvinceIntel[]> {
  return readCached("provinces-intel.json");
}

export function loadCrosswalk(): Promise<CrosswalkEntry[]> {
  return readCached("crosswalk-2014-2024.json");
}

export function loadNeighbourhoods(): Promise<NeighbourhoodTuple[]> {
  return readCached("neighbourhoods.json");
}

export function dataIntelFilePath(fileName: string): string {
  return join(DATA_DIR, fileName);
}

export interface ProvinceIndicators {
  code: string;
  name: LocalizedLabel;
  population2024: number;
  sex: { male?: number; female?: number };
  illiteracyRate10Plus: number | null;
  activityRate: number | null;
  unemploymentRate: number | null;
  higherEdPct: number | null;
  localLanguages: LocalLanguages;
  runningWaterPct: number | null;
  electricityPct: number | null;
}

export interface CommuneIntel {
  code: string;
  name: LocalizedLabel;
  establishments: number;
  businesses: number;
  jobs: number;
  founded2020Plus: number;
  industry: number;
  commerce: number;
  services: number;
  construction: number;
  dwellings: number;
  deficitRate: number | null;
}

export function loadProvincesIndicators(): Promise<ProvinceIndicators[]> {
  return readCached("provinces-indicators.json");
}

export function loadCommunesIntel(): Promise<CommuneIntel[]> {
  return readCached("communes-intel.json");
}

export function topCommunesByMetric(
  communes: readonly CommuneIntel[],
  metric: "businesses" | "jobs" | "founded2020Plus" | "industry" | "commerce" | "services" | "dwellings",
  limit = 15
): CommuneIntel[] {
  return [...communes].sort((a, b) => b[metric] - a[metric]).slice(0, Math.max(0, limit));
}

export function sectorSpecializationMatrix(
  regions: readonly RegionIntel[]
): Array<{ code: string; fr: string; industryPct: number; commercePct: number; servicesPct: number; constructionPct: number }> {
  return regions.map((r) => {
    const ind = r.economy.sector.industry ?? 0;
    const com = r.economy.sector.commerce ?? 0;
    const srv = r.economy.sector.services ?? 0;
    const con = r.economy.sector.construction ?? 0;
    const tot = ind + com + srv + con || 1;
    return {
      code: r.code,
      fr: r.name.fr,
      industryPct: Number(((ind / tot) * 100).toFixed(2)),
      commercePct: Number(((com / tot) * 100).toFixed(2)),
      servicesPct: Number(((srv / tot) * 100).toFixed(2)),
      constructionPct: Number(((con / tot) * 100).toFixed(2)),
    };
  });
}
