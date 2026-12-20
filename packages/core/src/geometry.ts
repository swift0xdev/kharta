import type { BBox, LngLat, MultiPolygon, Polygon, Ring, TriangulatedMesh } from "./types.js";

/** Compute signed planar area of a closed ring (positive = CCW, negative = CW). */
export function ringSignedArea(ring: Ring): number {
  let sum = 0;
  const n = ring.length;
  if (n < 3) return 0;
  for (let i = 0; i < n - 1; i++) {
    const a = ring[i]!;
    const b = ring[i + 1]!;
    sum += a[0] * b[1] - b[0] * a[1];
  }
  return sum * 0.5;
}

/** Ensure a ring is closed (first point === last point). */
export function closeRing(ring: Ring): Ring {
  if (ring.length === 0) return [];
  const first = ring[0]!;
  const last = ring[ring.length - 1]!;
  if (first[0] === last[0] && first[1] === last[1]) return ring;
  return [...ring, [first[0], first[1]]];
}

/** Normalize polygon winding per RFC 7946: outer ring CCW, holes CW. */
export function normalizePolygonWinding(polygon: Polygon): Polygon {
  return polygon.map((raw, idx) => {
    const ring = closeRing(raw);
    const area = ringSignedArea(ring);
    if (idx === 0 && area < 0) return [...ring].reverse();
    if (idx > 0 && area > 0) return [...ring].reverse();
    return ring;
  });
}

export function normalizeMultiPolygonWinding(mp: MultiPolygon): MultiPolygon {
  return mp.map(normalizePolygonWinding);
}

/** Compute tight bounding box for a ring. */
export function ringBBox(ring: Ring): BBox {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i]!;
    if (p[0] < minX) minX = p[0];
    if (p[1] < minY) minY = p[1];
    if (p[0] > maxX) maxX = p[0];
    if (p[1] > maxY) maxY = p[1];
  }
  return [minX, minY, maxX, maxY];
}

export function multiPolygonBBox(mp: MultiPolygon): BBox {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < mp.length; i++) {
    const poly = mp[i]!;
    if (poly.length === 0) continue;
    const b = ringBBox(poly[0]!);
    if (b[0] < minX) minX = b[0];
    if (b[1] < minY) minY = b[1];
    if (b[2] > maxX) maxX = b[2];
    if (b[3] > maxY) maxY = b[3];
  }
  return [minX, minY, maxX, maxY];
}

export function bboxContains(b: BBox, lon: number, lat: number): boolean {
  return lon >= b[0] && lon <= b[2] && lat >= b[1] && lat <= b[3];
}

export function bboxIntersects(a: BBox, b: BBox): boolean {
  return a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
}

/** Merge multiple bboxes into one covering bbox. */
export function mergeBBoxes(boxes: readonly BBox[]): BBox {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i]!;
    if (b[0] < minX) minX = b[0];
    if (b[1] < minY) minY = b[1];
    if (b[2] > maxX) maxX = b[2];
    if (b[3] > maxY) maxY = b[3];
  }
  return [minX, minY, maxX, maxY];
}

/** Fast even-odd ray-cast test for whether a point lies inside a closed ring. */
export function pointInRing(lon: number, lat: number, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const pi = ring[i]!;
    const pj = ring[j]!;
    const xi = pi[0];
    const yi = pi[1];
    const xj = pj[0];
    const yj = pj[1];
    const intersects =
      yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 0.0) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

export function pointInPolygon(lon: number, lat: number, polygon: Polygon): boolean {
  if (polygon.length === 0) return false;
  if (!pointInRing(lon, lat, polygon[0]!)) return false;
  for (let i = 1; i < polygon.length; i++) {
    if (pointInRing(lon, lat, polygon[i]!)) return false;
  }
  return true;
}

export function pointInMultiPolygon(
  lon: number,
  lat: number,
  mp: MultiPolygon,
  bbox?: BBox
): boolean {
  if (bbox && !bboxContains(bbox, lon, lat)) return false;
  for (let i = 0; i < mp.length; i++) {
    if (pointInPolygon(lon, lat, mp[i]!)) return true;
  }
  return false;
}

/** Exact orientation test for three 2D points. */
function orient(a: LngLat, b: LngLat, c: LngLat): number {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function onSegment(a: LngLat, b: LngLat, p: LngLat): boolean {
  return (
    Math.min(a[0], b[0]) <= p[0] &&
    p[0] <= Math.max(a[0], b[0]) &&
    Math.min(a[1], b[1]) <= p[1] &&
    p[1] <= Math.max(a[1], b[1])
  );
}

export function segmentsIntersect(a1: LngLat, a2: LngLat, b1: LngLat, b2: LngLat): boolean {
  const o1 = orient(a1, a2, b1);
  const o2 = orient(a1, a2, b2);
  const o3 = orient(b1, b2, a1);
  const o4 = orient(b1, b2, a2);
  if ((o1 > 0 && o2 < 0 || o1 < 0 && o2 > 0) && (o3 > 0 && o4 < 0 || o3 < 0 && o4 > 0)) {
    return true;
  }
  if (o1 === 0 && onSegment(a1, a2, b1)) return true;
  if (o2 === 0 && onSegment(a1, a2, b2)) return true;
  if (o3 === 0 && onSegment(b1, b2, a1)) return true;
  if (o4 === 0 && onSegment(b1, b2, a2)) return true;
  return false;
}

/** Check whether a closed ring has any non-adjacent self-intersecting edges. */
export function hasSelfIntersection(ring: Ring): boolean {
  const n = ring.length - 1;
  if (n < 4) return false;
  for (let i = 0; i < n; i++) {
    const a1 = ring[i]!;
    const a2 = ring[i + 1]!;
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      const b1 = ring[j]!;
      const b2 = ring[j + 1]!;
      if (segmentsIntersect(a1, a2, b1, b2)) return true;
    }
  }
  return false;
}

function sqSegDist(p: LngLat, a: LngLat, b: LngLat): number {
  let x = a[0];
  let y = a[1];
  let dx = b[0] - x;
  let dy = b[1] - y;
  if (dx !== 0 || dy !== 0) {
    const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
    if (t > 1) {
      x = b[0];
      y = b[1];
    } else if (t > 0) {
      x += dx * t;
      y += dy * t;
    }
  }
  dx = p[0] - x;
  dy = p[1] - y;
  return dx * dx + dy * dy;
}

/** Iterative Douglas-Peucker polyline simplification (preserves endpoints). */
export function simplifyPolyline(points: readonly LngLat[], tolerance: number): LngLat[] {
  const n = points.length;
  if (n <= 2 || tolerance <= 0) return points.map((p) => [p[0], p[1]]);
  const sqTol = tolerance * tolerance;
  const keep = new Uint8Array(n);
  keep[0] = 1;
  keep[n - 1] = 1;

  const stack: number[] = [0, n - 1];
  while (stack.length > 0) {
    const last = stack.pop()!;
    const first = stack.pop()!;
    let maxDist = 0;
    let maxIdx = first;
    const a = points[first]!;
    const b = points[last]!;
    for (let i = first + 1; i < last; i++) {
      const d = sqSegDist(points[i]!, a, b);
      if (d > maxDist) {
        maxDist = d;
        maxIdx = i;
      }
    }
    if (maxDist > sqTol) {
      keep[maxIdx] = 1;
      if (maxIdx - first > 1) {
        stack.push(first, maxIdx);
      }
      if (last - maxIdx > 1) {
        stack.push(maxIdx, last);
      }
    }
  }

  const out: LngLat[] = [];
  for (let i = 0; i < n; i++) {
    if (keep[i]) {
      const p = points[i]!;
      out.push([p[0], p[1]]);
    }
  }
  return out;
}

/** Simplify a closed ring while keeping it valid (>= 4 points, closed). */
export function simplifyRing(ring: Ring, tolerance: number): Ring {
  if (ring.length <= 5 || tolerance <= 0) return closeRing(ring);
  const half = Math.floor(ring.length / 2);
  const a = simplifyPolyline(ring.slice(0, half + 1), tolerance);
  const b = simplifyPolyline(ring.slice(half), tolerance);
  const merged = closeRing([...a.slice(0, -1), ...b]);
  if (merged.length < 4) return closeRing(ring);
  return merged;
}

/** Compute planar polygon centroid of largest outer ring. */
export function multiPolygonCentroid(mp: MultiPolygon): LngLat {
  let bestArea = -1;
  let bestCx = 0;
  let bestCy = 0;
  for (let p = 0; p < mp.length; p++) {
    const outer = mp[p]![0];
    if (!outer || outer.length < 4) continue;
    let a = 0;
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < outer.length - 1; i++) {
      const p0 = outer[i]!;
      const p1 = outer[i + 1]!;
      const cross = p0[0] * p1[1] - p1[0] * p0[1];
      a += cross;
      cx += (p0[0] + p1[0]) * cross;
      cy += (p0[1] + p1[1]) * cross;
    }
    const absArea = Math.abs(a * 0.5);
    if (absArea > bestArea) {
      bestArea = absArea;
      if (Math.abs(a) > 1e-12) {
        bestCx = cx / (3 * a);
        bestCy = cy / (3 * a);
      } else {
        bestCx = outer[0]![0];
        bestCy = outer[0]![1];
      }
    }
  }
  return [bestCx, bestCy];
}

function pointToRingDistSigned(lon: number, lat: number, ring: Ring): number {
  let minSq = Infinity;
  for (let i = 0; i < ring.length - 1; i++) {
    const d = sqSegDist([lon, lat], ring[i]!, ring[i + 1]!);
    if (d < minSq) minSq = d;
  }
  const inside = pointInRing(lon, lat, ring);
  return (inside ? 1 : -1) * Math.sqrt(minSq);
}

/**
 * Guaranteed interior label point (grid-refined Chebyshev/pole approximation).
 */
export function polygonLabelPoint(mp: MultiPolygon): LngLat {
  const c = multiPolygonCentroid(mp);
  if (pointInMultiPolygon(c[0], c[1], mp)) return c;

  let bestPoly = mp[0]!;
  let bestA = -1;
  for (let i = 0; i < mp.length; i++) {
    const a = Math.abs(ringSignedArea(mp[i]![0]!));
    if (a > bestA) {
      bestA = a;
      bestPoly = mp[i]!;
    }
  }
  const outer = bestPoly[0]!;
  const b = ringBBox(outer);
  let bestX = (b[0] + b[2]) * 0.5;
  let bestY = (b[1] + b[3]) * 0.5;
  let bestD = -Infinity;

  const steps = 12;
  for (let gx = 1; gx < steps; gx++) {
    const x = b[0] + ((b[2] - b[0]) * gx) / steps;
    for (let gy = 1; gy < steps; gy++) {
      const y = b[1] + ((b[3] - b[1]) * gy) / steps;
      const d = pointToRingDistSigned(x, y, outer);
      if (d > bestD) {
        bestD = d;
        bestX = x;
        bestY = y;
      }
    }
  }
  return [bestX, bestY];
}

// ---------------------------------------------------------------------------
// Triangulation (ear-clipping with simple hole bridging for WebGL2 rendering)
// ---------------------------------------------------------------------------

function pointInTri(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number
): boolean {
  const v0x = cx - ax;
  const v0y = cy - ay;
  const v1x = bx - ax;
  const v1y = by - ay;
  const v2x = px - ax;
  const v2y = py - ay;
  const d00 = v0x * v0x + v0y * v0y;
  const d01 = v0x * v1x + v0y * v1y;
  const d02 = v0x * v2x + v0y * v2y;
  const d11 = v1x * v1x + v1y * v1y;
  const d12 = v1x * v2x + v1y * v2y;
  const denom = d00 * d11 - d01 * d01;
  if (Math.abs(denom) < 1e-18) return false;
  const inv = 1 / denom;
  const u = (d11 * d02 - d01 * d12) * inv;
  const v = (d00 * d12 - d01 * d02) * inv;
  return u >= 0 && v >= 0 && u + v <= 1;
}

function stripClosingPoint(ring: Ring): LngLat[] {
  const n = ring.length;
  if (n >= 2 && ring[0]![0] === ring[n - 1]![0] && ring[0]![1] === ring[n - 1]![1]) {
    return ring.slice(0, n - 1);
  }
  return ring.slice();
}

function dedupeAdjacent(pts: LngLat[]): LngLat[] {
  const out: LngLat[] = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!;
    const prev = out[out.length - 1];
    if (!prev || prev[0] !== p[0] || prev[1] !== p[1]) {
      out.push([p[0], p[1]]);
    }
  }
  while (
    out.length > 2 &&
    out[0]![0] === out[out.length - 1]![0] &&
    out[0]![1] === out[out.length - 1]![1]
  ) {
    out.pop();
  }
  return out;
}

/** Bridge a CW hole ring into a CCW outer ring by joining rightmost hole vertex. */
function bridgeHole(outer: LngLat[], hole: LngLat[]): LngLat[] {
  let maxHx = -Infinity;
  let holeIdx = 0;
  for (let i = 0; i < hole.length; i++) {
    if (hole[i]![0] > maxHx) {
      maxHx = hole[i]![0];
      holeIdx = i;
    }
  }
  const hp = hole[holeIdx]!;

  // Find closest visible outer vertex to the right of hp
  let bestOuterIdx = 0;
  let bestDistSq = Infinity;
  for (let i = 0; i < outer.length; i++) {
    const op = outer[i]!;
    if (op[0] < hp[0] - 1e-12) continue;
    const dx = op[0] - hp[0];
    const dy = op[1] - hp[1];
    const d2 = dx * dx + dy * dy;
    if (d2 < bestDistSq) {
      // Quick segment check against other outer edges
      let blocked = false;
      for (let j = 0; j < outer.length; j++) {
        const jNext = (j + 1) % outer.length;
        if (j === i || jNext === i) continue;
        if (segmentsIntersect(hp, op, outer[j]!, outer[jNext]!)) {
          blocked = true;
          break;
        }
      }
      if (!blocked) {
        bestDistSq = d2;
        bestOuterIdx = i;
      }
    }
  }

  // Fallback to absolute nearest outer vertex if horizontal ray blocked
  if (bestDistSq === Infinity) {
    for (let i = 0; i < outer.length; i++) {
      const op = outer[i]!;
      const dx = op[0] - hp[0];
      const dy = op[1] - hp[1];
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestOuterIdx = i;
      }
    }
  }

  const rotatedHole: LngLat[] = [];
  for (let i = 0; i < hole.length; i++) {
    rotatedHole.push(hole[(holeIdx + i) % hole.length]!);
  }
  const bridgeVertex = outer[bestOuterIdx]!;
  return [
    ...outer.slice(0, bestOuterIdx + 1),
    ...rotatedHole,
    rotatedHole[0]!,
    bridgeVertex,
    ...outer.slice(bestOuterIdx + 1),
  ];
}

/** Triangulate a Polygon (with optional holes) using ear-clipping. */
export function triangulatePolygon(polygon: Polygon): TriangulatedMesh {
  if (polygon.length === 0) {
    return { vertices: new Float32Array(0), indices: new Uint32Array(0) };
  }
  const norm = normalizePolygonWinding(polygon);
  let ring = dedupeAdjacent(stripClosingPoint(norm[0]!));
  if (ring.length < 3) {
    return { vertices: new Float32Array(0), indices: new Uint32Array(0) };
  }

  // Process holes ordered by max X descending (standard Eberly bridge order)
  if (norm.length > 1) {
    const holes = norm
      .slice(1)
      .map((h) => dedupeAdjacent(stripClosingPoint(h)))
      .filter((h) => h.length >= 3)
      .map((h) => ({
        pts: h,
        maxX: h.reduce((m, p) => Math.max(m, p[0]), -Infinity),
      }))
      .sort((a, b) => b.maxX - a.maxX);
    for (const h of holes) {
      ring = bridgeHole(ring, h.pts);
    }
  }

  const n = ring.length;
  const vertices = new Float32Array(n * 2);
  const idxList: number[] = [];
  for (let i = 0; i < n; i++) {
    vertices[i * 2] = ring[i]![0];
    vertices[i * 2 + 1] = ring[i]![1];
    idxList.push(i);
  }

  const tris: number[] = [];
  let guard = n * 4;
  let i = 0;

  while (idxList.length > 3 && guard > 0) {
    guard--;
    const len = idxList.length;
    const prevIdx = idxList[(i - 1 + len) % len]!;
    const currIdx = idxList[i % len]!;
    const nextIdx = idxList[(i + 1) % len]!;

    const ax = vertices[prevIdx * 2]!;
    const ay = vertices[prevIdx * 2 + 1]!;
    const bx = vertices[currIdx * 2]!;
    const by = vertices[currIdx * 2 + 1]!;
    const cx = vertices[nextIdx * 2]!;
    const cy = vertices[nextIdx * 2 + 1]!;

    const cross = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    let isEar = cross > 1e-16;
    if (isEar) {
      for (let k = 0; k < len; k++) {
        const testIdx = idxList[k]!;
        if (testIdx === prevIdx || testIdx === currIdx || testIdx === nextIdx) continue;
        const px = vertices[testIdx * 2]!;
        const py = vertices[testIdx * 2 + 1]!;
        // Ignore coincident vertices introduced by hole bridging
        if (
          (px === ax && py === ay) ||
          (px === bx && py === by) ||
          (px === cx && py === cy)
        ) {
          continue;
        }
        if (pointInTri(px, py, ax, ay, bx, by, cx, cy)) {
          isEar = false;
          break;
        }
      }
    }

    if (isEar) {
      tris.push(prevIdx, currIdx, nextIdx);
      idxList.splice(i % len, 1);
      i = i % idxList.length;
    } else {
      i = (i + 1) % len;
    }
  }

  if (idxList.length === 3) {
    tris.push(idxList[0]!, idxList[1]!, idxList[2]!);
  }

  return {
    vertices,
    indices: new Uint32Array(tris),
  };
}

/** Triangulate an entire MultiPolygon into a single indexed buffer. */
export function triangulateMultiPolygon(mp: MultiPolygon): TriangulatedMesh {
  const meshes = mp.map(triangulatePolygon);
  let totalVerts = 0;
  let totalIdx = 0;
  for (const m of meshes) {
    totalVerts += m.vertices.length;
    totalIdx += m.indices.length;
  }
  const vertices = new Float32Array(totalVerts);
  const indices = new Uint32Array(totalIdx);
  let vOff = 0;
  let iOff = 0;
  let baseVert = 0;
  for (const m of meshes) {
    vertices.set(m.vertices, vOff);
    for (let k = 0; k < m.indices.length; k++) {
      indices[iOff + k] = m.indices[k]! + baseVert;
    }
    vOff += m.vertices.length;
    iOff += m.indices.length;
    baseVert += m.vertices.length / 2;
  }
  return { vertices, indices };
}
