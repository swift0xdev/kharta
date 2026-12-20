import type { LngLat, MultiPolygon, Polygon, Ring } from "@kharta/core";

function fmtNum(n: number, precision = 6): string {
  return Number(n.toFixed(precision)).toString();
}

function fmtRing(ring: Ring, precision = 6): string {
  return `(${ring.map((p) => `${fmtNum(p[0], precision)} ${fmtNum(p[1], precision)}`).join(", ")})`;
}

/** Serialize WGS84 Point to WKT. */
export function pointToWkt(pt: LngLat, precision = 6): string {
  return `POINT (${fmtNum(pt[0], precision)} ${fmtNum(pt[1], precision)})`;
}

/** Serialize LineString to WKT. */
export function lineToWkt(line: readonly LngLat[], precision = 6): string {
  return `LINESTRING (${line.map((p) => `${fmtNum(p[0], precision)} ${fmtNum(p[1], precision)}`).join(", ")})`;
}

/** Serialize Polygon to WKT. */
export function polygonToWkt(polygon: Polygon, precision = 6): string {
  return `POLYGON (${polygon.map((r) => fmtRing(r, precision)).join(", ")})`;
}

/** Serialize MultiPolygon to WKT (PostGIS / Spatialite / DuckDB ready). */
export function multiPolygonToWkt(mp: MultiPolygon, precision = 6): string {
  return `MULTIPOLYGON (${mp.map((poly) => `(${poly.map((r) => fmtRing(r, precision)).join(", ")})`).join(", ")})`;
}

/** Parse a coordinate pair string like "-7.5898 33.5731". */
function parseCoordPair(tok: string): LngLat {
  const parts = tok.trim().split(/\s+/).map(Number);
  if (parts.length < 2 || !Number.isFinite(parts[0]) || !Number.isFinite(parts[1])) {
    throw new Error(`Invalid WKT coordinate pair: "${tok}"`);
  }
  return [parts[0]!, parts[1]!];
}

function splitTopLevelGroups(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = -1;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "(") {
      if (depth === 0) start = i + 1;
      depth++;
    } else if (ch === ")") {
      depth--;
      if (depth === 0 && start !== -1) {
        out.push(text.slice(start, i));
        start = -1;
      }
    }
  }
  return out;
}

export type ParsedWkt =
  | { type: "Point"; coordinates: LngLat }
  | { type: "LineString"; coordinates: LngLat[] }
  | { type: "Polygon"; coordinates: Polygon }
  | { type: "MultiPolygon"; coordinates: MultiPolygon };

/** Minimal strict WKT parser for POINT, LINESTRING, POLYGON, and MULTIPOLYGON. */
export function parseWkt(wkt: string): ParsedWkt {
  const trimmed = wkt.trim();
  const parenIdx = trimmed.indexOf("(");
  if (parenIdx === -1 || !trimmed.endsWith(")")) {
    throw new Error("Invalid WKT syntax.");
  }
  const type = trimmed.slice(0, parenIdx).trim().toUpperCase();
  const inner = trimmed.slice(parenIdx + 1, -1).trim();

  if (type === "POINT") {
    return { type: "Point", coordinates: parseCoordPair(inner) };
  }
  if (type === "LINESTRING") {
    return { type: "LineString", coordinates: inner.split(",").map(parseCoordPair) };
  }
  if (type === "POLYGON") {
    const rings = splitTopLevelGroups(`(${inner})`).length === 1 && !inner.includes("(")
      ? [inner]
      : splitTopLevelGroups(inner);
    return {
      type: "Polygon",
      coordinates: rings.map((r) => r.split(",").map(parseCoordPair)),
    };
  }
  if (type === "MULTIPOLYGON") {
    const polys = splitTopLevelGroups(inner).map((polyStr) =>
      splitTopLevelGroups(polyStr).map((r) => r.split(",").map(parseCoordPair))
    );
    return { type: "MultiPolygon", coordinates: polys };
  }
  throw new Error(`Unsupported WKT geometry type: "${type}"`);
}
