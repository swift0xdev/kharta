/**
 * Lightweight DEM / Elevation Grid sampler: bilinear lookup, slope, aspect, hillshade, and line-of-sight viewshed.
 */

export interface ElevationGrid {
  readonly cols: number;
  readonly rows: number;
  readonly cellSizeMeters: number;
  readonly values: Float32Array; // row-major elevation in meters
}

export function createSyntheticAtlasGrid(cols = 32, rows = 32, cellSizeMeters = 250): ElevationGrid {
  const values = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const nx = (c / (cols - 1)) * 2 - 1;
      const ny = (r / (rows - 1)) * 2 - 1;
      // Smooth Atlas-like ridge + Toubkal peak
      const ridge = Math.exp(-Math.pow((ny - nx * 0.35) * 2.4, 2)) * 2400;
      const peak = Math.exp(-((nx + 0.1) ** 2 + (ny + 0.05) ** 2) * 8) * 1767;
      const ripple = (Math.sin(c * 0.45) + Math.cos(r * 0.4)) * 90;
      values[r * cols + c] = Math.max(0, 350 + ridge + peak + ripple);
    }
  }
  return { cols, rows, cellSizeMeters, values };
}

export function sampleElevation(grid: ElevationGrid, x: number, y: number): number {
  const cx = Math.max(0, Math.min(grid.cols - 1.001, x));
  const cy = Math.max(0, Math.min(grid.rows - 1.001, y));
  const x0 = Math.floor(cx);
  const y0 = Math.floor(cy);
  const dx = cx - x0;
  const dy = cy - y0;
  const v00 = grid.values[y0 * grid.cols + x0] ?? 0;
  const v10 = grid.values[y0 * grid.cols + x0 + 1] ?? v00;
  const v01 = grid.values[(y0 + 1) * grid.cols + x0] ?? v00;
  const v11 = grid.values[(y0 + 1) * grid.cols + x0 + 1] ?? v00;
  return (1 - dy) * ((1 - dx) * v00 + dx * v10) + dy * ((1 - dx) * v01 + dx * v11);
}

export function computeSlopeAspect(
  grid: ElevationGrid,
  col: number,
  row: number
): { readonly slopeDeg: number; readonly aspectDeg: number; readonly hillshade: number } {
  const x = Math.max(1, Math.min(grid.cols - 2, Math.floor(col)));
  const y = Math.max(1, Math.min(grid.rows - 2, Math.floor(row)));
  const z = (c: number, r: number) => grid.values[r * grid.cols + c] ?? 0;
  const dzdx = (z(x + 1, y) - z(x - 1, y)) / (2 * grid.cellSizeMeters);
  const dzdy = (z(x, y + 1) - z(x, y - 1)) / (2 * grid.cellSizeMeters);
  const slopeRad = Math.atan(Math.hypot(dzdx, dzdy));
  const aspectRad = Math.atan2(dzdy, -dzdx);
  const aspectDeg = ((aspectRad * 180) / Math.PI + 360) % 360;

  // Sun azimuth 315° (NW), altitude 45°
  const alt = Math.PI / 4;
  const az = (315 * Math.PI) / 180;
  const hs = Math.max(
    0,
    Math.min(
      1,
      Math.cos(Math.PI / 2 - alt) * Math.cos(slopeRad) +
        Math.sin(Math.PI / 2 - alt) * Math.sin(slopeRad) * Math.cos(az - aspectRad)
    )
  );

  return {
    slopeDeg: Number(((slopeRad * 180) / Math.PI).toFixed(1)),
    aspectDeg: Number(aspectDeg.toFixed(1)),
    hillshade: Number(hs.toFixed(3)),
  };
}

/** Test line-of-sight visibility between two grid cells (with optional observer/target mast heights). */
export function hasLineOfSight(
  grid: ElevationGrid,
  from: { col: number; row: number; heightM?: number },
  to: { col: number; row: number; heightM?: number },
  steps = 40
): boolean {
  const z0 = sampleElevation(grid, from.col, from.row) + (from.heightM ?? 2);
  const z1 = sampleElevation(grid, to.col, to.row) + (to.heightM ?? 2);
  const n = Math.max(4, steps);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = from.col + (to.col - from.col) * t;
    const y = from.row + (to.row - from.row) * t;
    const rayZ = z0 + (z1 - z0) * t;
    if (sampleElevation(grid, x, y) > rayZ) return false;
  }
  return true;
}
