import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { decodeKhb, type AdminLevel, type BBox, type KhbLayer, type LngLat } from "@kharta/core";

const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "data");

export type RegionCode =
  | "01" | "02" | "03" | "04" | "05" | "06"
  | "07" | "08" | "09" | "10" | "11" | "12";

export const REGION_CODES: readonly RegionCode[] = [
  "01", "02", "03", "04", "05", "06",
  "07", "08", "09", "10", "11", "12",
];

export type LodLevel = 0 | 1 | 2 | 3;

export interface GazetteerEntry {
  code: string;
  level: Exclude<AdminLevel, "national">;
  fr: string;
  ar: string;
  zgh?: string;
  parentRegion?: string;
  parentProvince?: string;
  parentCommune?: string;
  type?: string;
  pop: number;
  centroid?: LngLat;
  bbox?: BBox;
  postcodes?: string[];
  aliases?: string[];
  geometryMissing?: boolean;
}

export interface AdjacencyGraph {
  regions: Record<string, string[]>;
  provinces: Record<string, string[]>;
}

export type PostcodeTuple = [postcode: string, communeCode: string, labels: string[]];

const layerCache = new Map<string, KhbLayer>();

/** Resolve absolute filesystem path to a packaged data artifact (Node.js). */
export function dataFilePath(fileName: string): string {
  return join(DATA_DIR, fileName);
}

/** Read raw `.khb` binary bytes for a layer/LOD (Node.js). */
export async function readLayerBytes(
  fileName: string
): Promise<Uint8Array> {
  const buf = await readFile(dataFilePath(fileName));
  return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
}

async function loadCached(fileName: string): Promise<KhbLayer> {
  const hit = layerCache.get(fileName);
  if (hit) return hit;
  const bytes = await readLayerBytes(fileName);
  const layer = decodeKhb(bytes);
  layerCache.set(fileName, layer);
  return layer;
}

export function loadNational(lod: LodLevel = 1): Promise<KhbLayer> {
  return loadCached(`national.lod${lod}.khb`);
}

export function loadRegions(lod: LodLevel = 1): Promise<KhbLayer> {
  return loadCached(`regions.lod${lod}.khb`);
}

export function loadProvinces(lod: LodLevel = 1): Promise<KhbLayer> {
  return loadCached(`provinces.lod${lod}.khb`);
}

export function loadCommunes(lod: 1 | 2 = 1): Promise<KhbLayer> {
  return loadCached(`communes.lod${lod}.khb`);
}

export function loadArrondissements(lod: 0 | 1 = 1): Promise<KhbLayer> {
  return loadCached(`arrondissements.lod${lod}.khb`);
}

/** Browser-safe `.khb` decoder helper for layers served via static URL / fetch. */
export async function fetchKhbLayer(url: string): Promise<KhbLayer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`);
  return decodeKhb(new Uint8Array(await res.arrayBuffer()));
}

let gazCache: GazetteerEntry[] | null = null;
export async function loadGazetteer(): Promise<GazetteerEntry[]> {
  if (gazCache) return gazCache;
  gazCache = JSON.parse(await readFile(dataFilePath("gazetteer.json"), "utf8")) as GazetteerEntry[];
  return gazCache;
}

let adjCache: AdjacencyGraph | null = null;
export async function loadAdjacency(): Promise<AdjacencyGraph> {
  if (adjCache) return adjCache;
  adjCache = JSON.parse(await readFile(dataFilePath("adjacency.json"), "utf8")) as AdjacencyGraph;
  return adjCache;
}

let postcodeCache: PostcodeTuple[] | null = null;
export async function loadPostcodes(): Promise<PostcodeTuple[]> {
  if (postcodeCache) return postcodeCache;
  postcodeCache = JSON.parse(
    await readFile(dataFilePath("postcodes.json"), "utf8")
  ) as PostcodeTuple[];
  return postcodeCache;
}

export function clearDataCache(): void {
  layerCache.clear();
  gazCache = null;
  adjCache = null;
  postcodeCache = null;
}
