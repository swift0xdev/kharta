/**
 * Optional native/WASM acceleration interface (pure-TS fallback always available)
 * + MapLibre GL style JSON exporter + GeoJSON diff/audit engine.
 */

export interface KhartaKernel {
  readonly backend: "wasm" | "pure-ts";
  haversineKm(lon1: number, lat1: number, lon2: number, lat2: number): number;
  crc32(bytes: Uint8Array): number;
  bboxOfCoords(coords: ReadonlyArray<readonly [number, number]>): readonly [number, number, number, number];
}

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[i] = c >>> 0;
}

export function createPureTsKernel(): KhartaKernel {
  return {
    backend: "pure-ts",
    haversineKm(lon1, lat1, lon2, lat2) {
      const r = (d: number) => (d * Math.PI) / 180;
      const dLat = r(lat2 - lat1);
      const dLon = r(lon2 - lon1);
      const s = Math.sin(dLat / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(dLon / 2) ** 2;
      return 6371.0088 * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
    },
    crc32(bytes) {
      let c = 0xffffffff;
      for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]!) & 0xff]! ^ (c >>> 8);
      return (c ^ 0xffffffff) >>> 0;
    },
    bboxOfCoords(coords) {
      if (coords.length === 0) return [0, 0, 0, 0];
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const [x, y] of coords) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
      return [minX, minY, maxX, maxY];
    },
  };
}

export type MapStyleThemeId = "zellige" | "obsidian" | "atlas" | "sahara" | "light" | "print";

const STYLE_PALETTES: Readonly<Record<MapStyleThemeId, { bg: string; fill: string; line: string; label: string; accent: string }>> = {
  zellige: { bg: "#09172e", fill: "#0d5c4d", line: "#d4af37", label: "#f7f1e3", accent: "#c1272d" },
  obsidian: { bg: "#050811", fill: "#0f172a", line: "#22d3ee", label: "#e2e8f0", accent: "#38bdf8" },
  atlas: { bg: "#1c2a36", fill: "#28404d", line: "#f59e0b", label: "#f8fafc", accent: "#fbbf24" },
  sahara: { bg: "#29140c", fill: "#5a2e18", line: "#fbbf24", label: "#fef3c7", accent: "#ea580c" },
  light: { bg: "#f8fafc", fill: "#d1fae5", line: "#0f766e", label: "#0f172a", accent: "#006233" },
  print: { bg: "#ffffff", fill: "#e2e8f0", line: "#0f172a", label: "#000000", accent: "#334155" },
};

/** Generate a MapLibre GL v8 style specification referencing verified Kharta GeoJSON sources. */
export function exportMapLibreStyle(
  theme: MapStyleThemeId = "zellige",
  sourceUrl = "http://127.0.0.1:4170/data/regions.geojson"
): Record<string, unknown> {
  const p = STYLE_PALETTES[theme];
  return {
    version: 8,
    name: `Kharta ${theme.charAt(0).toUpperCase() + theme.slice(1)} — Morocco`,
    metadata: { generator: "kharta/wasm-bridge@0.8.0", attribution: "© OSM (ODbL) · HCP RGPH 2024" },
    sources: {
      "kharta-regions": {
        type: "geojson",
        data: sourceUrl,
      },
    },
    layers: [
      { id: "background", type: "background", paint: { "background-color": p.bg } },
      {
        id: "morocco-regions-fill",
        type: "fill",
        source: "kharta-regions",
        paint: { "fill-color": p.fill, "fill-opacity": 0.9 },
      },
      {
        id: "morocco-regions-outline",
        type: "line",
        source: "kharta-regions",
        paint: { "line-color": p.line, "line-width": 1.6 },
      },
      {
        id: "morocco-region-labels",
        type: "symbol",
        source: "kharta-regions",
        layout: { "text-field": ["get", "fr", ["get", "name"]], "text-size": 12 },
        paint: { "text-color": p.label, "text-halo-color": p.bg, "text-halo-width": 1.5 },
      },
    ],
  };
}

export interface GeoJsonDiffFinding {
  readonly code: string;
  readonly severity: "error" | "warn" | "info";
  readonly message: string;
}

export interface GeoJsonDiffReport {
  readonly baselineCount: number;
  readonly candidateCount: number;
  readonly addedIds: readonly string[];
  readonly removedIds: readonly string[];
  readonly modifiedIds: readonly string[];
  readonly southernCoverageLost: boolean;
  readonly findings: readonly GeoJsonDiffFinding[];
}

interface GenericFeature {
  id?: string | number;
  properties?: Record<string, unknown>;
  geometry?: { type?: string; coordinates?: unknown };
}

function featureKey(f: GenericFeature, fallbackIdx: number): string {
  const props = f.properties ?? {};
  return String(props.code ?? f.id ?? (props.name as { fr?: string } | undefined)?.fr ?? `idx-${fallbackIdx}`);
}

function flattenCoords(raw: unknown, out: Array<[number, number]> = []): Array<[number, number]> {
  if (!Array.isArray(raw)) return out;
  if (raw.length >= 2 && typeof raw[0] === "number" && typeof raw[1] === "number") {
    out.push([raw[0], raw[1]]);
    return out;
  }
  for (const item of raw) flattenCoords(item, out);
  return out;
}

/** Compare two Morocco GeoJSON FeatureCollections to catch dropped regions or southern truncation in PRs. */
export function diffMoroccoGeoJson(
  baseline: { features?: readonly GenericFeature[] },
  candidate: { features?: readonly GenericFeature[] }
): GeoJsonDiffReport {
  const baseFeats = baseline.features ?? [];
  const candFeats = candidate.features ?? [];
  const kernel = createPureTsKernel();

  const baseMap = new Map<string, { bbox: readonly [number, number, number, number]; count: number }>();
  const candMap = new Map<string, { bbox: readonly [number, number, number, number]; count: number }>();
  let baseMinLat = Infinity;
  let candMinLat = Infinity;

  baseFeats.forEach((f, i) => {
    const coords = flattenCoords(f.geometry?.coordinates);
    const bbox = kernel.bboxOfCoords(coords);
    if (coords.length > 0 && bbox[1] < baseMinLat) baseMinLat = bbox[1];
    baseMap.set(featureKey(f, i), { bbox, count: coords.length });
  });
  candFeats.forEach((f, i) => {
    const coords = flattenCoords(f.geometry?.coordinates);
    const bbox = kernel.bboxOfCoords(coords);
    if (coords.length > 0 && bbox[1] < candMinLat) candMinLat = bbox[1];
    candMap.set(featureKey(f, i), { bbox, count: coords.length });
  });

  const addedIds: string[] = [];
  const removedIds: string[] = [];
  const modifiedIds: string[] = [];
  const findings: GeoJsonDiffFinding[] = [];

  for (const [k, info] of baseMap) {
    const c = candMap.get(k);
    if (!c) {
      removedIds.push(k);
      findings.push({ code: "FEATURE_REMOVED", severity: "error", message: `Feature '${k}' was removed.` });
    } else if (
      c.count !== info.count ||
      c.bbox.some((v, idx) => Math.abs(v - info.bbox[idx]!) > 0.01)
    ) {
      modifiedIds.push(k);
      findings.push({ code: "GEOMETRY_MODIFIED", severity: "info", message: `Feature '${k}' geometry changed (${info.count} → ${c.count} vertices).` });
    }
  }
  for (const k of candMap.keys()) {
    if (!baseMap.has(k)) {
      addedIds.push(k);
      findings.push({ code: "FEATURE_ADDED", severity: "info", message: `Feature '${k}' was added.` });
    }
  }

  const southernCoverageLost = Number.isFinite(baseMinLat) && Number.isFinite(candMinLat) && candMinLat - baseMinLat > 1.0;
  if (southernCoverageLost) {
    findings.push({
      code: "SOUTHERN_TRUNCATION",
      severity: "error",
      message: `Southern latitude jumped north from ${baseMinLat.toFixed(2)}° to ${candMinLat.toFixed(2)}° (>1° loss).`,
    });
  }

  return {
    baselineCount: baseFeats.length,
    candidateCount: candFeats.length,
    addedIds,
    removedIds,
    modifiedIds,
    southernCoverageLost,
    findings,
  };
}

export * from "./gpkg-sql.js";
export * from "./compact-chunk.js";
export * from "./sarif-diff.js";
export * from "./svg-diff.js";
