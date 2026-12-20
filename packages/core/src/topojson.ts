import type { LngLat, MultiPolygon, Ring } from "./types.js";
import { closeRing, normalizeMultiPolygonWinding } from "./geometry.js";

export interface TopoJsonTopology {
  type: "Topology";
  transform?: {
    scale: [number, number];
    translate: [number, number];
  };
  bbox?: [number, number, number, number];
  arcs: [number, number][][];
  objects: Record<string, TopoJsonGeometryCollection>;
}

export interface TopoJsonGeometryCollection {
  type: "GeometryCollection";
  geometries: TopoJsonGeometry[];
}

export type TopoJsonGeometry =
  | {
      type: "Polygon";
      arcs: number[][];
      properties?: Record<string, unknown>;
      id?: string | number;
    }
  | {
      type: "MultiPolygon";
      arcs: number[][][];
      properties?: Record<string, unknown>;
      id?: string | number;
    };

export interface DecodedTopoFeature {
  id?: string | number;
  properties: Record<string, unknown>;
  polygons: MultiPolygon;
}

/** Decode quantized TopoJSON arcs into WGS84 coordinate arrays (zero dependencies). */
export function decodeTopoArcs(topology: TopoJsonTopology): LngLat[][] {
  const transform = topology.transform;
  const decoded: LngLat[][] = new Array(topology.arcs.length);
  for (let i = 0; i < topology.arcs.length; i++) {
    const raw = topology.arcs[i]!;
    const out: LngLat[] = new Array(raw.length);
    let x = 0;
    let y = 0;
    for (let j = 0; j < raw.length; j++) {
      const pt = raw[j]!;
      if (transform) {
        x += pt[0];
        y += pt[1];
        out[j] = [
          x * transform.scale[0] + transform.translate[0],
          y * transform.scale[1] + transform.translate[1],
        ];
      } else {
        out[j] = [pt[0], pt[1]];
      }
    }
    decoded[i] = out;
  }
  return decoded;
}

function stitchArcIndices(arcIndices: readonly number[], arcs: readonly LngLat[][]): Ring {
  const coords: LngLat[] = [];
  for (let i = 0; i < arcIndices.length; i++) {
    const rawIdx = arcIndices[i]!;
    const arc = rawIdx < 0 ? [...arcs[~rawIdx]!].reverse() : arcs[rawIdx]!;
    const start = coords.length === 0 ? 0 : 1;
    for (let j = start; j < arc.length; j++) {
      coords.push(arc[j]!);
    }
  }
  return closeRing(coords);
}

/** Extract normalized MultiPolygon features from a named TopoJSON object. */
export function decodeTopoObject(
  topology: TopoJsonTopology,
  objectName: string
): DecodedTopoFeature[] {
  const obj = topology.objects[objectName];
  if (!obj || obj.type !== "GeometryCollection") {
    throw new Error(`TopoJSON object "${objectName}" not found`);
  }
  const arcs = decodeTopoArcs(topology);
  const features: DecodedTopoFeature[] = [];

  for (const geom of obj.geometries) {
    let rawPolys: MultiPolygon = [];
    if (geom.type === "Polygon") {
      rawPolys = [geom.arcs.map((ringArcs) => stitchArcIndices(ringArcs, arcs))];
    } else if (geom.type === "MultiPolygon") {
      rawPolys = geom.arcs.map((polyArcs) =>
        polyArcs.map((ringArcs) => stitchArcIndices(ringArcs, arcs))
      );
    } else {
      continue;
    }

    const feat: DecodedTopoFeature = {
      properties: geom.properties ?? {},
      polygons: normalizeMultiPolygonWinding(rawPolys),
    };
    if (geom.id !== undefined) {
      feat.id = geom.id;
    }
    features.push(feat);
  }
  return features;
}
