/**
 * DEM Hydrology & Terrain Analysis:
 * - D8 flow direction
 * - Flow accumulation grid
 * - Terrain Ruggedness Index (TRI)
 * - Polyline elevation & cumulative climb/descent profile
 */
import { sampleElevation, type ElevationGrid } from "./terrain.js";

// 8-neighbor offsets (clockwise starting East)
const D8_OFFSETS: readonly [number, number][] = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
];

/**
 * Compute D8 steepest-descent flow direction index (0..7) or -1 for local sink/boundary.
 */
export function computeFlowDirectionD8(grid: ElevationGrid): Int8Array {
  const dir = new Int8Array(grid.cols * grid.rows);
  dir.fill(-1);
  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.cols; c++) {
      const z0 = grid.values[r * grid.cols + c] ?? 0;
      let steepest = 0;
      let bestDir = -1;
      for (let d = 0; d < 8; d++) {
        const [dc, dr] = D8_OFFSETS[d]!;
        const nc = c + dc;
        const nr = r + dr;
        if (nc < 0 || nr < 0 || nc >= grid.cols || nr >= grid.rows) continue;
        const dist = (dc !== 0 && dr !== 0 ? Math.SQRT2 : 1) * grid.cellSizeMeters;
        const drop = (z0 - (grid.values[nr * grid.cols + nc] ?? z0)) / dist;
        if (drop > steepest) {
          steepest = drop;
          bestDir = d;
        }
      }
      dir[r * grid.cols + c] = bestDir;
    }
  }
  return dir;
}

/**
 * Compute D8 flow accumulation (number of upslope cells draining through each cell, incl. self).
 */
export function computeFlowAccumulation(grid: ElevationGrid): Float32Array {
  const dir = computeFlowDirectionD8(grid);
  const n = grid.cols * grid.rows;
  const order = Array.from({ length: n }, (_, i) => i).sort(
    (a, b) => (grid.values[b] ?? 0) - (grid.values[a] ?? 0)
  );
  const acc = new Float32Array(n);
  acc.fill(1);

  for (const idx of order) {
    const d = dir[idx] ?? -1;
    if (d < 0) continue;
    const r = Math.floor(idx / grid.cols);
    const c = idx % grid.cols;
    const [dc, dr] = D8_OFFSETS[d]!;
    const nc = c + dc;
    const nr = r + dr;
    if (nc >= 0 && nr >= 0 && nc < grid.cols && nr < grid.rows) {
      const nextIdx = nr * grid.cols + nc;
      acc[nextIdx] = (acc[nextIdx] ?? 1) + (acc[idx] ?? 1);
    }
  }
  return acc;
}

/**
 * Compute Riley Terrain Ruggedness Index (mean squared height difference vs 8 neighbors).
 */
export function computeTerrainRuggednessIndex(grid: ElevationGrid): Float32Array {
  const out = new Float32Array(grid.cols * grid.rows);
  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.cols; c++) {
      const z0 = grid.values[r * grid.cols + c] ?? 0;
      let sumSq = 0;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nc = c + dc;
          const nr = r + dr;
          if (nc < 0 || nr < 0 || nc >= grid.cols || nr >= grid.rows) continue;
          const diff = (grid.values[nr * grid.cols + nc] ?? z0) - z0;
          sumSq += diff * diff;
          count++;
        }
      }
      out[r * grid.cols + c] = count > 0 ? Math.sqrt(sumSq / count) : 0;
    }
  }
  return out;
}

export interface ElevationProfilePoint {
  readonly distanceKm: number;
  readonly elevationM: number;
  readonly gradePct: number;
}

/**
 * Sample an elevation profile along a sequence of grid coordinates (x=col, y=row).
 */
export function extractElevationProfile(
  grid: ElevationGrid,
  path: readonly [number, number][],
  samplesPerSegment = 10
): {
  readonly points: readonly ElevationProfilePoint[];
  readonly totalDistanceKm: number;
  readonly totalGainM: number;
  readonly totalLossM: number;
  readonly minElevationM: number;
  readonly maxElevationM: number;
} {
  if (path.length === 0) {
    return { points: [], totalDistanceKm: 0, totalGainM: 0, totalLossM: 0, minElevationM: 0, maxElevationM: 0 };
  }
  const points: ElevationProfilePoint[] = [];
  let distM = 0;
  let gain = 0;
  let loss = 0;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let prevZ = sampleElevation(grid, path[0]![0], path[0]![1]);
  minZ = prevZ;
  maxZ = prevZ;
  points.push({ distanceKm: 0, elevationM: Math.round(prevZ * 10) / 10, gradePct: 0 });

  for (let i = 1; i < path.length; i++) {
    const [x0, y0] = path[i - 1]!;
    const [x1, y1] = path[i]!;
    const segLenM = Math.hypot(x1 - x0, y1 - y0) * grid.cellSizeMeters;
    const stepLenM = segLenM / Math.max(1, samplesPerSegment);
    for (let s = 1; s <= samplesPerSegment; s++) {
      const t = s / samplesPerSegment;
      const z = sampleElevation(grid, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
      const dz = z - prevZ;
      if (dz > 0) gain += dz;
      else loss += Math.abs(dz);
      distM += stepLenM;
      minZ = Math.min(minZ, z);
      maxZ = Math.max(maxZ, z);
      const grade = stepLenM > 0 ? (dz / stepLenM) * 100 : 0;
      points.push({
        distanceKm: Math.round((distM / 1000) * 1000) / 1000,
        elevationM: Math.round(z * 10) / 10,
        gradePct: Math.round(grade * 10) / 10,
      });
      prevZ = z;
    }
  }

  return {
    points,
    totalDistanceKm: Math.round((distM / 1000) * 1000) / 1000,
    totalGainM: Math.round(gain * 10) / 10,
    totalLossM: Math.round(loss * 10) / 10,
    minElevationM: Math.round(minZ * 10) / 10,
    maxElevationM: Math.round(maxZ * 10) / 10,
  };
}
