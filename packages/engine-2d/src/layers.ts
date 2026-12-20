import type { KhbLayer, LngLat, MultiPolygon } from "@kharta/core";
import { buildZelligeRosette, resolvePalette, type ZelligeConfig } from "@kharta/zellige";
import type { Camera2D } from "./camera.js";

export type HeatmapRampName = "viridis" | "magma" | "emerald" | "zellige";

export interface FlowArc2D {
  readonly from: LngLat;
  readonly to: LngLat;
  readonly value: number;
  readonly label?: string;
  readonly color?: string;
}

export interface BubbleMarker2D {
  readonly coord: LngLat;
  readonly value: number;
  readonly label?: string;
  readonly color?: string;
}

export interface HexbinCell2D {
  readonly q: number;
  readonly r: number;
  readonly center: LngLat;
  readonly count: number;
}

export interface ChoroplethStyle {
  readonly fillResolver: (code: string, value: number | undefined) => string;
  readonly strokeColor: string;
  readonly strokeWidth: number;
  readonly hoveredCode?: string | null;
  readonly selectedCode?: string | null;
  readonly highlightColor?: string;
  readonly pattern?: CanvasPattern | null;
  readonly patternAlpha?: number;
}

/** 256-entry RGBA lookup table for raster KDE heatmaps. */
export function buildHeatmapLut(ramp: HeatmapRampName = "viridis"): Uint8ClampedArray {
  const stops: Readonly<Record<HeatmapRampName, ReadonlyArray<readonly [number, number, number, number]>>> = {
    viridis: [
      [0.0, 68, 1, 84],
      [0.25, 59, 82, 139],
      [0.5, 33, 145, 140],
      [0.75, 94, 201, 98],
      [1.0, 253, 231, 37],
    ],
    magma: [
      [0.0, 0, 0, 4],
      [0.25, 81, 18, 124],
      [0.5, 183, 55, 121],
      [0.75, 252, 137, 97],
      [1.0, 252, 253, 191],
    ],
    emerald: [
      [0.0, 5, 32, 24],
      [0.3, 0, 98, 51],
      [0.65, 16, 185, 129],
      [1.0, 212, 175, 55],
    ],
    zellige: [
      [0.0, 14, 59, 130],
      [0.35, 15, 122, 104],
      [0.7, 212, 175, 55],
      [1.0, 193, 39, 45],
    ],
  };
  const s = stops[ramp];
  const lut = new Uint8ClampedArray(256 * 4);
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    let lo = s[0]!;
    let hi = s[s.length - 1]!;
    for (let k = 1; k < s.length; k++) {
      if (t <= s[k]![0]) {
        lo = s[k - 1]!;
        hi = s[k]!;
        break;
      }
    }
    const f = hi[0] === lo[0] ? 0 : (t - lo[0]) / (hi[0] - lo[0]);
    lut[i * 4] = Math.round(lo[1] + (hi[1] - lo[1]) * f);
    lut[i * 4 + 1] = Math.round(lo[2] + (hi[2] - lo[2]) * f);
    lut[i * 4 + 2] = Math.round(lo[3] + (hi[3] - lo[3]) * f);
    lut[i * 4 + 3] = i < 4 ? 0 : Math.round(Math.min(220, t * 245));
  }
  return lut;
}

/** Generate an offscreen CanvasPattern filled with a geometric Moroccan Zellige rosette tile. */
export function createZelligeCanvasPattern(
  ctx: CanvasRenderingContext2D,
  config: ZelligeConfig = {}
): CanvasPattern | null {
  if (typeof document === "undefined") return null;
  const radius = config.radius ?? 28;
  const cell = buildZelligeRosette({ ...config, radius, mortarGap: config.mortarGap ?? 0.6 });
  const pal = resolvePalette(config.palette);
  const size = Math.max(16, Math.round(radius * 2));
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const octx = off.getContext("2d");
  if (!octx) return null;
  octx.fillStyle = pal.mortar;
  octx.fillRect(0, 0, size, size);
  octx.translate(size / 2, size / 2);
  for (const f of cell.faces) {
    if (f.points.length < 3) continue;
    octx.beginPath();
    f.points.forEach((p, i) => {
      if (i === 0) octx.moveTo(p.x, p.y);
      else octx.lineTo(p.x, p.y);
    });
    octx.closePath();
    octx.fillStyle =
      f.role === "core"
        ? pal.core
        : f.role === "petal"
          ? pal.petal
          : f.role === "kite"
            ? pal.kite
            : pal.border;
    octx.fill();
  }
  return ctx.createPattern(off, "repeat");
}

function traceMultiPolygon(ctx: CanvasRenderingContext2D, mp: MultiPolygon, camera: Camera2D): void {
  ctx.beginPath();
  for (let p = 0; p < mp.length; p++) {
    const poly = mp[p]!;
    for (let r = 0; r < poly.length; r++) {
      const ring = poly[r]!;
      for (let i = 0; i < ring.length; i++) {
        const [sx, sy] = camera.lngLatToScreen(ring[i]!);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
    }
  }
}

/** Paint a `.khb` layer as crisp Canvas2D choropleth polygons with optional Zellige texture overlay. */
export function drawChoroplethLayer(
  ctx: CanvasRenderingContext2D,
  layer: KhbLayer,
  values: Readonly<Record<string, number>>,
  camera: Camera2D,
  style: ChoroplethStyle
): void {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  for (const f of layer.features) {
    const code = f.meta.code;
    const isHovered = style.hoveredCode === code;
    const isSelected = style.selectedCode === code;
    traceMultiPolygon(ctx, f.polygons, camera);
    ctx.fillStyle = style.fillResolver(code, values[code]);
    ctx.fill("evenodd");

    if (style.pattern) {
      ctx.save();
      ctx.globalAlpha = style.patternAlpha ?? 0.14;
      ctx.fillStyle = style.pattern;
      ctx.fill("evenodd");
      ctx.restore();
    }

    ctx.lineWidth = isSelected ? style.strokeWidth * 2.4 : isHovered ? style.strokeWidth * 1.8 : style.strokeWidth;
    ctx.strokeStyle =
      isSelected || isHovered ? (style.highlightColor ?? "#d4af37") : style.strokeColor;
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw quadratic curved corridor flow arcs with animated travelling light beads. */
export function drawFlowArcs2D(
  ctx: CanvasRenderingContext2D,
  arcs: readonly FlowArc2D[],
  camera: Camera2D,
  timeSec = 0
): void {
  if (arcs.length === 0) return;
  const maxVal = Math.max(1, ...arcs.map((a) => a.value));
  ctx.save();
  ctx.lineCap = "round";

  arcs.forEach((arc, idx) => {
    const [x0, y0] = camera.lngLatToScreen(arc.from);
    const [x1, y1] = camera.lngLatToScreen(arc.to);
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) return;
    const lift = Math.min(120, dist * 0.24);
    const cx = mx - (dy / dist) * lift;
    const cy = my + (dx / dist) * lift;
    const color = arc.color ?? "#22d3ee";
    const width = 1.2 + (arc.value / maxVal) * 2.8;

    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();

    // Animated bead along quadratic Bezier at parameter t
    const t = (timeSec * (0.28 + (idx % 3) * 0.08) + idx * 0.17) % 1;
    const omt = 1 - t;
    const bx = omt * omt * x0 + 2 * omt * t * cx + t * t * x1;
    const by = omt * omt * y0 + 2 * omt * t * cy + t * t * y1;
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(bx, by, width + 1.4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

/** Draw proportional circle markers (hubs, orders, branches). */
export function drawBubbleMarkers2D(
  ctx: CanvasRenderingContext2D,
  bubbles: readonly BubbleMarker2D[],
  camera: Camera2D
): void {
  if (bubbles.length === 0) return;
  const maxVal = Math.max(1, ...bubbles.map((b) => Math.max(0, b.value)));
  ctx.save();
  for (const b of bubbles) {
    const [sx, sy] = camera.lngLatToScreen(b.coord);
    const r = 4 + Math.sqrt(Math.max(0, b.value) / maxVal) * 22;
    const color = b.color ?? "#d4af37";
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.32;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.95;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(sx, sy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Bin arbitrary [lon, lat] points into axial hexagons for fast Canvas2D aggregation. */
export function computeHexbins(points: readonly LngLat[], cellDeg = 0.45): HexbinCell2D[] {
  const buckets = new Map<string, { q: number; r: number; sumLon: number; sumLat: number; count: number }>();
  const size = Math.max(0.05, cellDeg);
  const sqrt3 = Math.sqrt(3);
  for (const [lon, lat] of points) {
    const qf = ((sqrt3 / 3) * lon - (1 / 3) * lat) / size;
    const rf = ((2 / 3) * lat) / size;
    const q = Math.round(qf);
    const r = Math.round(rf);
    const key = `${q}:${r}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.sumLon += lon;
      existing.sumLat += lat;
      existing.count += 1;
    } else {
      buckets.set(key, { q, r, sumLon: lon, sumLat: lat, count: 1 });
    }
  }
  return [...buckets.values()].map((b) => ({
    q: b.q,
    r: b.r,
    center: [b.sumLon / b.count, b.sumLat / b.count] as const,
    count: b.count,
  }));
}

export function drawHexbins2D(
  ctx: CanvasRenderingContext2D,
  cells: readonly HexbinCell2D[],
  camera: Camera2D,
  radiusPx = 18
): void {
  if (cells.length === 0) return;
  const maxC = Math.max(1, ...cells.map((c) => c.count));
  ctx.save();
  for (const cell of cells) {
    const [cx, cy] = camera.lngLatToScreen(cell.center);
    const t = cell.count / maxC;
    const r = radiusPx * (0.45 + 0.55 * Math.sqrt(t));
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI / 3) * i - Math.PI / 6;
      const vx = cx + r * Math.cos(ang);
      const vy = cy + r * Math.sin(ang);
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fillStyle = `rgba(16, 185, 129, ${(0.22 + t * 0.65).toFixed(2)})`;
    ctx.strokeStyle = "rgba(212, 175, 55, 0.55)";
    ctx.lineWidth = 1;
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/** Pure CPU Gaussian KDE density grid rasterizer (usable in Node tests or Canvas ImageData). */
export function rasterizeKdeGrid(
  points: ReadonlyArray<{ readonly coord: LngLat; readonly weight?: number }>,
  camera: Camera2D,
  gridW: number,
  gridH: number,
  bandwidthPx = 28,
  ramp: HeatmapRampName = "viridis"
): Uint8ClampedArray {
  const rgba = new Uint8ClampedArray(gridW * gridH * 4);
  if (points.length === 0 || gridW <= 0 || gridH <= 0) return rgba;
  const lut = buildHeatmapLut(ramp);
  const density = new Float32Array(gridW * gridH);
  const sxScale = gridW / Math.max(1, camera.width);
  const syScale = gridH / Math.max(1, camera.height);
  const sigma = Math.max(2, bandwidthPx * ((sxScale + syScale) / 2));
  const inv2s2 = 1 / (2 * sigma * sigma);
  const radius = Math.ceil(sigma * 3);

  for (const pt of points) {
    const [px, py] = camera.lngLatToScreen(pt.coord);
    const gx = Math.round(px * sxScale);
    const gy = Math.round(py * syScale);
    const w = pt.weight ?? 1;
    const x0 = Math.max(0, gx - radius);
    const x1 = Math.min(gridW - 1, gx + radius);
    const y0 = Math.max(0, gy - radius);
    const y1 = Math.min(gridH - 1, gy + radius);
    for (let y = y0; y <= y1; y++) {
      const dy = y - gy;
      const row = y * gridW;
      for (let x = x0; x <= x1; x++) {
        const dx = x - gx;
        density[row + x] = density[row + x]! + w * Math.exp(-(dx * dx + dy * dy) * inv2s2);
      }
    }
  }

  let peak = 0;
  for (let i = 0; i < density.length; i++) {
    if (density[i]! > peak) peak = density[i]!;
  }
  if (peak <= 0) return rgba;
  for (let i = 0; i < density.length; i++) {
    const idx = Math.min(255, Math.max(0, Math.round((density[i]! / peak) * 255))) * 4;
    rgba[i * 4] = lut[idx]!;
    rgba[i * 4 + 1] = lut[idx + 1]!;
    rgba[i * 4 + 2] = lut[idx + 2]!;
    rgba[i * 4 + 3] = lut[idx + 3]!;
  }
  return rgba;
}
