import { haversineKm, toRad, type BBox, type LngLat, type Polygon } from "@kharta/core";

export interface HexCell {
  id: string;
  q: number;
  r: number;
  center: LngLat;
  polygon: Polygon;
  count: number;
  weightSum: number;
}

export interface GridCell {
  id: string;
  col: number;
  row: number;
  bbox: BBox;
  center: LngLat;
  count: number;
  weightSum: number;
}

export interface KdeGrid {
  bbox: BBox;
  cols: number;
  rows: number;
  cellWidthDeg: number;
  cellHeightDeg: number;
  maxDensity: number;
  values: Float32Array;
}

/**
 * Aggregate weighted points into a flat-top axial hexagonal grid (H3-inspired local binning).
 */
export function aggregateHexbins(
  points: ReadonlyArray<{ coord: LngLat; weight?: number }>,
  radiusKm = 35,
  refLatDeg = 29.0
): HexCell[] {
  const kmPerDegLat = 111.195;
  const cosRef = Math.max(0.1, Math.cos(toRad(refLatDeg)));
  const kmPerDegLon = kmPerDegLat * cosRef;
  const size = radiusKm; // hex radius in km in local tangent plane

  const cells = new Map<string, HexCell>();

  const axialRound = (fq: number, fr: number): [number, number] => {
    const fs = -fq - fr;
    let q = Math.round(fq);
    let r = Math.round(fr);
    const s = Math.round(fs);
    const qDiff = Math.abs(q - fq);
    const rDiff = Math.abs(r - fr);
    const sDiff = Math.abs(s - fs);
    if (qDiff > rDiff && qDiff > sDiff) q = -r - s;
    else if (rDiff > sDiff) r = -q - s;
    return [q, r];
  };

  for (const pt of points) {
    const x = pt.coord[0] * kmPerDegLon;
    const y = pt.coord[1] * kmPerDegLat;
    const fq = ((2 / 3) * x) / size;
    const fr = ((-1 / 3) * x + (Math.sqrt(3) / 3) * y) / size;
    const [q, r] = axialRound(fq, fr);
    const id = `${q}:${r}`;
    const w = pt.weight ?? 1;

    let cell = cells.get(id);
    if (!cell) {
      const cxKm = size * (1.5 * q);
      const cyKm = size * ((Math.sqrt(3) / 2) * q + Math.sqrt(3) * r);
      const ring: LngLat[] = [];
      for (let k = 0; k < 6; k++) {
        const angle = (Math.PI / 3) * k;
        const vx = (cxKm + size * Math.cos(angle)) / kmPerDegLon;
        const vy = (cyKm + size * Math.sin(angle)) / kmPerDegLat;
        ring.push([vx, vy]);
      }
      ring.push([ring[0]![0], ring[0]![1]]);
      cell = {
        id,
        q,
        r,
        center: [cxKm / kmPerDegLon, cyKm / kmPerDegLat],
        polygon: [ring],
        count: 0,
        weightSum: 0,
      };
      cells.set(id, cell);
    }
    cell.count++;
    cell.weightSum += w;
  }

  return [...cells.values()].sort((a, b) => b.weightSum - a.weightSum);
}

/** Aggregate weighted points into a rectangular lat/lon grid inside `bbox`. */
export function aggregateSquareGrid(
  points: ReadonlyArray<{ coord: LngLat; weight?: number }>,
  bbox: BBox,
  cols: number,
  rows: number
): GridCell[] {
  const cCount = Math.max(1, cols);
  const rCount = Math.max(1, rows);
  const cellW = (bbox[2] - bbox[0]) / cCount;
  const cellH = (bbox[3] - bbox[1]) / rCount;
  const map = new Map<string, GridCell>();

  for (const pt of points) {
    const [lon, lat] = pt.coord;
    if (lon < bbox[0] || lon > bbox[2] || lat < bbox[1] || lat > bbox[3]) continue;
    const col = Math.min(cCount - 1, Math.floor((lon - bbox[0]) / cellW));
    const row = Math.min(rCount - 1, Math.floor((lat - bbox[1]) / cellH));
    const id = `${col}:${row}`;
    let cell = map.get(id);
    if (!cell) {
      const minX = bbox[0] + col * cellW;
      const minY = bbox[1] + row * cellH;
      cell = {
        id,
        col,
        row,
        bbox: [minX, minY, minX + cellW, minY + cellH],
        center: [minX + cellW * 0.5, minY + cellH * 0.5],
        count: 0,
        weightSum: 0,
      };
      map.set(id, cell);
    }
    cell.count++;
    cell.weightSum += pt.weight ?? 1;
  }

  return [...map.values()].sort((a, b) => b.weightSum - a.weightSum);
}

/**
 * Compute a 2D Gaussian Kernel Density Estimation (KDE) heatmap raster over `bbox`.
 */
export function computeKdeGrid(
  points: ReadonlyArray<{ coord: LngLat; weight?: number }>,
  bbox: BBox,
  cols = 64,
  rows = 64,
  bandwidthKm = 65
): KdeGrid {
  const values = new Float32Array(cols * rows);
  const cellW = (bbox[2] - bbox[0]) / cols;
  const cellH = (bbox[3] - bbox[1]) / rows;
  const inv2SigmaSq = 1 / (2 * Math.max(1, bandwidthKm) ** 2);
  let maxDensity = 0;

  for (let row = 0; row < rows; row++) {
    const lat = bbox[1] + (row + 0.5) * cellH;
    for (let col = 0; col < cols; col++) {
      const lon = bbox[0] + (col + 0.5) * cellW;
      let acc = 0;
      for (let i = 0; i < points.length; i++) {
        const pt = points[i]!;
        const d = haversineKm([lon, lat], pt.coord);
        if (d > bandwidthKm * 3.5) continue;
        acc += (pt.weight ?? 1) * Math.exp(-(d * d) * inv2SigmaSq);
      }
      values[row * cols + col] = acc;
      if (acc > maxDensity) maxDensity = acc;
    }
  }

  return {
    bbox,
    cols,
    rows,
    cellWidthDeg: cellW,
    cellHeightDeg: cellH,
    maxDensity,
    values,
  };
}
