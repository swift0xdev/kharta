import { haversineKm, type BBox, type LngLat } from "@kharta/core";
import type { Camera2D } from "./camera.js";

export interface HudStyle {
  readonly bg: string;
  readonly border: string;
  readonly text: string;
  readonly accent: string;
}

const DEFAULT_HUD: HudStyle = {
  bg: "rgba(9, 11, 16, 0.78)",
  border: "rgba(148, 163, 184, 0.25)",
  text: "#f1f5f9",
  accent: "#d4af37",
};

/** Compute a human-friendly metric scale-bar distance and pixel width at the viewport center. */
export function computeScaleBar(
  camera: Camera2D,
  maxBarPx = 140
): { readonly km: number; readonly label: string; readonly widthPx: number } {
  const cy = camera.height / 2;
  const cx = camera.width / 2;
  const a = camera.screenToLngLat(cx - maxBarPx / 2, cy);
  const b = camera.screenToLngLat(cx + maxBarPx / 2, cy);
  const maxKm = Math.max(0.05, haversineKm(a, b));
  const niceSteps = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 300, 500, 1000];
  let chosen = niceSteps[0]!;
  for (const step of niceSteps) {
    if (step <= maxKm) chosen = step;
  }
  const widthPx = Math.max(24, Math.min(maxBarPx, (chosen / maxKm) * maxBarPx));
  const label = chosen < 1 ? `${Math.round(chosen * 1000)} m` : `${chosen} km`;
  return { km: chosen, label, widthPx };
}

/** Measure total length (km) and enclosed spherical-approx area (km²) of an interactive ruler polyline. */
export function measureRulerMetrics(points: readonly LngLat[]): {
  readonly totalKm: number;
  readonly segmentsKm: readonly number[];
  readonly areaKm2: number;
} {
  if (points.length < 2) return { totalKm: 0, segmentsKm: [], areaKm2: 0 };
  const segmentsKm: number[] = [];
  let totalKm = 0;
  for (let i = 1; i < points.length; i++) {
    const d = haversineKm(points[i - 1]!, points[i]!);
    segmentsKm.push(d);
    totalKm += d;
  }
  // Planar local-equirectangular polygon area approximation if >= 3 vertices.
  let areaKm2 = 0;
  if (points.length >= 3) {
    const meanLatRad = ((points.reduce((s, p) => s + p[1], 0) / points.length) * Math.PI) / 180;
    const kx = 111.32 * Math.cos(meanLatRad);
    const ky = 110.574;
    let sum = 0;
    for (let i = 0; i < points.length; i++) {
      const a = points[i]!;
      const b = points[(i + 1) % points.length]!;
      sum += a[0] * kx * (b[1] * ky) - b[0] * kx * (a[1] * ky);
    }
    areaKm2 = Math.abs(sum) * 0.5;
  }
  return { totalKm, segmentsKm, areaKm2 };
}

/** Draw cartographic scale bar, compass rose, coordinate readout, and optional mini-map. */
export function drawCartographicHud(
  ctx: CanvasRenderingContext2D,
  camera: Camera2D,
  options: {
    readonly style?: HudStyle;
    readonly cursorLngLat?: LngLat | null;
    readonly worldBBox?: BBox;
    readonly showMiniMap?: boolean;
    readonly showCompass?: boolean;
    readonly showScaleBar?: boolean;
    readonly rulerPoints?: readonly LngLat[];
  } = {}
): void {
  const style = options.style ?? DEFAULT_HUD;
  const w = camera.width;
  const h = camera.height;

  ctx.save();

  // Interactive distance/area ruler path
  if (options.rulerPoints && options.rulerPoints.length > 0) {
    const pts = options.rulerPoints;
    const metrics = measureRulerMetrics(pts);
    ctx.strokeStyle = style.accent;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const [sx, sy] = camera.lngLatToScreen(p);
      if (idx === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    if (pts.length >= 3) {
      ctx.fillStyle = "rgba(212, 175, 55, 0.14)";
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const [sx, sy] = camera.lngLatToScreen(p);
        if (idx === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.closePath();
      ctx.fill();
    }

    for (const p of pts) {
      const [sx, sy] = camera.lngLatToScreen(p);
      ctx.fillStyle = style.accent;
      ctx.strokeStyle = "#090b10";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    const last = pts[pts.length - 1]!;
    const [lx, ly] = camera.lngLatToScreen(last);
    const label =
      pts.length >= 3
        ? `${metrics.totalKm.toFixed(1)} km · ${metrics.areaKm2.toFixed(0)} km²`
        : `${metrics.totalKm.toFixed(1)} km`;
    ctx.font = "700 11px ui-monospace, monospace";
    const tw = ctx.measureText(label).width + 14;
    ctx.fillStyle = style.bg;
    ctx.strokeStyle = style.accent;
    ctx.lineWidth = 1;
    ctx.fillRect(lx + 10, ly - 14, tw, 22);
    ctx.strokeRect(lx + 10, ly - 14, tw, 22);
    ctx.fillStyle = style.accent;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText(label, lx + 17, ly - 3);
  }

  // Scale bar (bottom-left)
  if (options.showScaleBar !== false) {
    const sb = computeScaleBar(camera);
    const bx = 18;
    const by = h - 24;
    ctx.fillStyle = style.bg;
    ctx.strokeStyle = style.border;
    ctx.lineWidth = 1;
    ctx.fillRect(bx - 6, by - 22, sb.widthPx + 12, 32);
    ctx.strokeRect(bx - 6, by - 22, sb.widthPx + 12, 32);
    ctx.strokeStyle = style.text;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx, by - 5);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx + sb.widthPx, by);
    ctx.lineTo(bx + sb.widthPx, by - 5);
    ctx.stroke();
    ctx.fillStyle = style.text;
    ctx.font = "600 10.5px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText(sb.label, bx + sb.widthPx / 2, by - 10);
  }

  // Coordinate readout (bottom-center-left)
  if (options.cursorLngLat) {
    const [lon, lat] = options.cursorLngLat;
    const text = `${lat.toFixed(4)}°N  ${Math.abs(lon).toFixed(4)}°${lon < 0 ? "W" : "E"}`;
    ctx.font = "600 11px ui-monospace, monospace";
    const tw = ctx.measureText(text).width + 18;
    ctx.fillStyle = style.bg;
    ctx.strokeStyle = style.border;
    ctx.fillRect(w - tw - 16, h - 42, tw, 26);
    ctx.strokeRect(w - tw - 16, h - 42, tw, 26);
    ctx.fillStyle = style.text;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(text, w - 25, h - 29);
  }

  // Compass rose (top-right)
  if (options.showCompass !== false) {
    const cx = w - 36;
    const cy = 36;
    const r = 18;
    ctx.fillStyle = style.bg;
    ctx.strokeStyle = style.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // North needle
    ctx.fillStyle = style.accent;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r + 4);
    ctx.lineTo(cx - 4.5, cy + 2);
    ctx.lineTo(cx + 4.5, cy + 2);
    ctx.closePath();
    ctx.fill();
    // South needle
    ctx.fillStyle = style.text;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.moveTo(cx, cy + r - 4);
    ctx.lineTo(cx - 4.5, cy + 2);
    ctx.lineTo(cx + 4.5, cy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = style.accent;
    ctx.font = "800 8.5px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText("N", cx, cy - r + 2);
  }

  // Viewport inset mini-map (bottom-right above coordinates)
  if (options.showMiniMap && options.worldBBox) {
    const [wx0, wy0, wx1, wy1] = options.worldBBox;
    const mw = 96;
    const mh = 84;
    const mx = w - mw - 16;
    const my = h - mh - 52;
    ctx.fillStyle = style.bg;
    ctx.strokeStyle = style.border;
    ctx.lineWidth = 1;
    ctx.fillRect(mx, my, mw, mh);
    ctx.strokeRect(mx, my, mw, mh);
    const tl = camera.screenToLngLat(0, 0);
    const br = camera.screenToLngLat(w, h);
    const lonSpan = Math.max(0.01, wx1 - wx0);
    const latSpan = Math.max(0.01, wy1 - wy0);
    const rx0 = Math.max(mx, mx + ((tl[0] - wx0) / lonSpan) * mw);
    const ry0 = Math.max(my, my + ((wy1 - tl[1]) / latSpan) * mh);
    const rx1 = Math.min(mx + mw, mx + ((br[0] - wx0) / lonSpan) * mw);
    const ry1 = Math.min(my + mh, my + ((wy1 - br[1]) / latSpan) * mh);
    ctx.strokeStyle = style.accent;
    ctx.fillStyle = "rgba(212, 175, 55, 0.16)";
    ctx.lineWidth = 1.5;
    ctx.fillRect(rx0, ry0, Math.max(4, rx1 - rx0), Math.max(4, ry1 - ry0));
    ctx.strokeRect(rx0, ry0, Math.max(4, rx1 - rx0), Math.max(4, ry1 - ry0));
  }

  ctx.restore();
}
