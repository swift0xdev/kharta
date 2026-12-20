import {
  getProjection,
  mergeBBoxes,
  polygonLabelPoint,
  type BBox,
  type KhbLayer,
  type LngLat,
  type ProjectionId,
} from "@kharta/core";
import { getTheme, type KhartaTheme, type ThemeId } from "./themes.js";

export type ZelligePatternKind = "8-fold" | "10-fold" | "12-fold" | "hex-lattice";

/** Generate exact radial star-polygon SVG path data centered at (cx, cy). */
export function starPolygonPath(
  cx: number,
  cy: number,
  points: number,
  outerR: number,
  innerR: number,
  rotationDeg = 0
): string {
  let d = "";
  const total = points * 2;
  const rotRad = (rotationDeg * Math.PI) / 180;
  for (let i = 0; i < total; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = rotRad + (i * Math.PI) / points - Math.PI / 2;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    d += `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
  }
  return `${d}Z`;
}

/** Generate a standalone Moroccan Zellige geometric SVG `<pattern>` tile. */
export function buildZelligePatternDef(
  id: string,
  kind: ZelligePatternKind,
  strokeColor: string,
  accentColor: string,
  size = 64
): string {
  const c = size / 2;
  if (kind === "8-fold") {
    const s1 = starPolygonPath(c, c, 8, size * 0.44, size * 0.25, 0);
    const s2 = starPolygonPath(c, c, 8, size * 0.24, size * 0.14, 22.5);
    return (
      `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">` +
      `<path d="${s1}" fill="none" stroke="${strokeColor}" stroke-width="0.7" stroke-opacity="0.42"/>` +
      `<path d="${s2}" fill="none" stroke="${accentColor}" stroke-width="0.55" stroke-opacity="0.32"/>` +
      `<rect x="${(size * 0.21).toFixed(1)}" y="${(size * 0.21).toFixed(1)}" width="${(size * 0.58).toFixed(1)}" height="${(size * 0.58).toFixed(1)}" fill="none" stroke="${strokeColor}" stroke-width="0.4" stroke-opacity="0.22" transform="rotate(45 ${c} ${c})"/>` +
      `</pattern>`
    );
  }
  if (kind === "10-fold") {
    const s1 = starPolygonPath(c, c, 10, size * 0.44, size * 0.27, 0);
    const s2 = starPolygonPath(c, c, 10, size * 0.2, size * 0.12, 18);
    return (
      `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">` +
      `<path d="${s1}" fill="none" stroke="${strokeColor}" stroke-width="0.65" stroke-opacity="0.4"/>` +
      `<path d="${s2}" fill="none" stroke="${accentColor}" stroke-width="0.5" stroke-opacity="0.3"/>` +
      `</pattern>`
    );
  }
  if (kind === "12-fold") {
    const s1 = starPolygonPath(c, c, 12, size * 0.45, size * 0.28, 0);
    const s2 = starPolygonPath(c, c, 12, size * 0.22, size * 0.13, 15);
    return (
      `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">` +
      `<path d="${s1}" fill="none" stroke="${strokeColor}" stroke-width="0.65" stroke-opacity="0.4"/>` +
      `<path d="${s2}" fill="none" stroke="${accentColor}" stroke-width="0.55" stroke-opacity="0.32"/>` +
      `<circle cx="${c}" cy="${c}" r="${(size * 0.46).toFixed(1)}" fill="none" stroke="${strokeColor}" stroke-width="0.35" stroke-opacity="0.18"/>` +
      `</pattern>`
    );
  }
  const r = size * 0.46;
  let hex = "";
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    hex += `${i === 0 ? "M" : "L"}${(c + r * Math.cos(a)).toFixed(2)},${(c + r * Math.sin(a)).toFixed(2)}`;
  }
  return (
    `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">` +
    `<path d="${hex}Z" fill="none" stroke="${strokeColor}" stroke-width="0.6" stroke-opacity="0.35"/>` +
    `</pattern>`
  );
}

/** 3x3 bivariate choropleth color matrix (rows = Y tertile low->high, cols = X tertile low->high). */
export const BIVARIATE_PALETTES = {
  obsidian: [
    ["#102138", "#0d4f7a", "#22d3ee"],
    ["#3b2a52", "#476c85", "#4cd4c0"],
    ["#b91c5c", "#a36c8c", "#facc15"],
  ],
  zellige: [
    ["#e8e0cc", "#76b89c", "#006233"],
    ["#d9a59c", "#8c9282", "#145369"],
    ["#c1272d", "#873348", "#102a52"],
  ],
} as const;

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function tertile(val: number, sorted: readonly number[]): 0 | 1 | 2 {
  if (sorted.length < 3) return 1;
  const t1 = sorted[Math.floor(sorted.length / 3)]!;
  const t2 = sorted[Math.floor((sorted.length * 2) / 3)]!;
  if (val <= t1) return 0;
  if (val <= t2) return 1;
  return 2;
}

export interface BivariateOptions {
  width?: number;
  height?: number;
  theme?: ThemeId | KhartaTheme;
  palette?: keyof typeof BIVARIATE_PALETTES;
  projection?: ProjectionId;
  xValues: Record<string, number>;
  yValues: Record<string, number>;
  xLabel: string;
  yLabel: string;
  title?: string;
}

/** Render a publication-grade 3x3 bivariate choropleth map of Morocco. */
export function renderBivariateSvg(layer: KhbLayer, options: BivariateOptions): string {
  const width = options.width ?? 920;
  const height = options.height ?? 780;
  const theme = getTheme(options.theme ?? "obsidian");
  const proj = getProjection(options.projection ?? "albers-morocco");
  const matrix = BIVARIATE_PALETTES[options.palette ?? "obsidian"];

  const rawBbox = mergeBBoxes(layer.features.map((f) => f.bbox));
  const corners: LngLat[] = [
    [rawBbox[0], rawBbox[1]], [rawBbox[2], rawBbox[1]],
    [rawBbox[0], rawBbox[3]], [rawBbox[2], rawBbox[3]],
  ];
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const c of corners) {
    const p = proj.project(c);
    if (p[0] < minX) minX = p[0];
    if (p[0] > maxX) maxX = p[0];
    if (p[1] < minY) minY = p[1];
    if (p[1] > maxY) maxY = p[1];
  }
  const pad = 52;
  const scale = Math.min((width - pad * 2) / (maxX - minX || 1), (height - 110 - pad) / (maxY - minY || 1));
  const ox = pad + ((width - pad * 2) - (maxX - minX) * scale) * 0.5;
  const oy = 74 + ((height - 110 - pad) - (maxY - minY) * scale) * 0.5;
  const yUp = proj.id === "mercator" || proj.id.startsWith("epsg:");

  const toScreen = (coord: LngLat): [number, number] => {
    const p = proj.project(coord);
    return [ox + (p[0] - minX) * scale, yUp ? oy + (maxY - p[1]) * scale : oy + (p[1] - minY) * scale];
  };

  const xs = layer.features.map((f) => options.xValues[f.meta.code]).filter((v): v is number => Number.isFinite(v)).sort((a, b) => a - b);
  const ys = layer.features.map((f) => options.yValues[f.meta.code]).filter((v): v is number => Number.isFinite(v)).sort((a, b) => a - b);

  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">`,
    `<defs>${buildZelligePatternDef("bv-zel", "12-fold", theme.gridColor, theme.stroke, 58)}</defs>`,
    `<rect width="${width}" height="${height}" fill="${theme.background}"/>`,
    `<rect width="${width}" height="${height}" fill="url(#bv-zel)" opacity="0.45"/>`,
  ];

  if (options.title) {
    parts.push(`<text x="28" y="38" font-family="ui-sans-serif, system-ui, sans-serif" font-size="21" font-weight="800" fill="${theme.labelColor}">${esc(options.title)}</text>`);
    parts.push(`<text x="28" y="57" font-family="ui-monospace, monospace" font-size="11" fill="${theme.mutedText}">Bivariate 3×3: ${esc(options.xLabel)} × ${esc(options.yLabel)}</text>`);
  }

  for (const f of layer.features) {
    const xv = options.xValues[f.meta.code];
    const yv = options.yValues[f.meta.code];
    const fill =
      xv !== undefined && yv !== undefined
        ? matrix[tertile(yv, ys)]![tertile(xv, xs)]!
        : theme.landFill;
    let d = "";
    for (const poly of f.polygons) {
      for (const ring of poly) {
        for (let i = 0; i < ring.length; i++) {
          const [sx, sy] = toScreen(ring[i]!);
          d += `${i === 0 ? "M" : "L"}${sx.toFixed(1)},${sy.toFixed(1)}`;
        }
        d += "Z";
      }
    }
    parts.push(`<path d="${d}" fill="${fill}" fill-rule="evenodd" stroke="${theme.background}" stroke-width="1.1" data-code="${esc(f.meta.code)}"><title>${esc(f.meta.name.fr)} (${xv ?? "—"}, ${yv ?? "—"})</title></path>`);
  }

  // 3x3 diamond legend
  const lx = 48;
  const ly = height - 150;
  const cell = 24;
  parts.push(`<g transform="translate(${lx}, ${ly})">`);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      parts.push(`<rect x="${c * cell}" y="${(2 - r) * cell}" width="${cell}" height="${cell}" fill="${matrix[r]![c]!}" stroke="${theme.background}" stroke-width="1"/>`);
    }
  }
  parts.push(`<text x="36" y="${cell * 3 + 16}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" fill="${theme.labelColor}">${esc(options.xLabel)} →</text>`);
  parts.push(`<text x="-10" y="36" text-anchor="middle" transform="rotate(-90 -10 36)" font-family="ui-monospace, monospace" font-size="10" fill="${theme.labelColor}">${esc(options.yLabel)} →</text>`);
  parts.push(`</g>`);
  parts.push(`<text x="${width - 20}" y="${height - 12}" text-anchor="end" font-family="ui-monospace, monospace" font-size="9.5" fill="${theme.mutedText}">Kharta Bivariate · © OpenStreetMap contributors (ODbL) · HCP RGPH 2024</text>`);
  parts.push(`</svg>`);
  return parts.join("");
}

export interface BubbleItem {
  coord: LngLat;
  value: number;
  label?: string;
  color?: string;
}

/** Render a proportional bubble/symbol cartogram over Morocco. */
export function renderBubbleMapSvg(
  baseLayer: KhbLayer,
  bubbles: readonly BubbleItem[],
  options: { width?: number; height?: number; theme?: ThemeId; title?: string; projection?: ProjectionId } = {}
): string {
  const width = options.width ?? 900;
  const height = options.height ?? 760;
  const theme = getTheme(options.theme ?? "obsidian");
  const proj = getProjection(options.projection ?? "albers-morocco");
  const rawBbox: BBox = mergeBBoxes(baseLayer.features.map((f) => f.bbox));
  const corners: LngLat[] = [
    [rawBbox[0], rawBbox[1]], [rawBbox[2], rawBbox[1]],
    [rawBbox[0], rawBbox[3]], [rawBbox[2], rawBbox[3]],
  ];
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const c of corners) {
    const p = proj.project(c);
    if (p[0] < minX) minX = p[0];
    if (p[0] > maxX) maxX = p[0];
    if (p[1] < minY) minY = p[1];
    if (p[1] > maxY) maxY = p[1];
  }
  const pad = 44;
  const scale = Math.min((width - pad * 2) / (maxX - minX || 1), (height - 90 - pad) / (maxY - minY || 1));
  const ox = pad + ((width - pad * 2) - (maxX - minX) * scale) * 0.5;
  const oy = 60 + ((height - 90 - pad) - (maxY - minY) * scale) * 0.5;
  const yUp = proj.id === "mercator" || proj.id.startsWith("epsg:");
  const toScreen = (coord: LngLat): [number, number] => {
    const p = proj.project(coord);
    return [ox + (p[0] - minX) * scale, yUp ? oy + (maxY - p[1]) * scale : oy + (p[1] - minY) * scale];
  };

  const maxV = Math.max(1, ...bubbles.map((b) => Math.max(0, b.value)));
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">`,
    `<rect width="${width}" height="${height}" fill="${theme.background}"/>`,
  ];
  if (options.title) {
    parts.push(`<text x="28" y="36" font-family="ui-sans-serif, system-ui, sans-serif" font-size="20" font-weight="800" fill="${theme.labelColor}">${esc(options.title)}</text>`);
  }
  for (const f of baseLayer.features) {
    let d = "";
    for (const poly of f.polygons) {
      for (const ring of poly) {
        for (let i = 0; i < ring.length; i++) {
          const [sx, sy] = toScreen(ring[i]!);
          d += `${i === 0 ? "M" : "L"}${sx.toFixed(1)},${sy.toFixed(1)}`;
        }
        d += "Z";
      }
    }
    parts.push(`<path d="${d}" fill="${theme.landFill}" stroke="${theme.stroke}" stroke-width="0.7" fill-rule="evenodd"/>`);
  }

  for (const b of [...bubbles].sort((x, y) => y.value - x.value)) {
    const [x, y] = toScreen(b.coord);
    const r = Math.max(3, Math.sqrt(Math.max(0, b.value) / maxV) * 34);
    const col = b.color ?? theme.arcColor;
    parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${col}" fill-opacity="0.32" stroke="${col}" stroke-width="1.4"/>`);
    if (b.label && r >= 10) {
      parts.push(`<text x="${x.toFixed(1)}" y="${(y + 3.5).toFixed(1)}" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="10" font-weight="700" fill="${theme.labelColor}">${esc(b.label)}</text>`);
    }
  }
  // Ensure polygonLabelPoint import stays actively used for future label anchors
  void polygonLabelPoint;
  parts.push(`</svg>`);
  return parts.join("");
}

/** Render a 2x2 or 3x2 small-multiples poster comparing multiple metrics across Morocco. */
export function renderSmallMultiplesSvg(
  layer: KhbLayer,
  panels: ReadonlyArray<{ title: string; values: Record<string, number>; theme?: ThemeId }>,
  options: { cols?: number; panelWidth?: number; panelHeight?: number; background?: string } = {}
): string {
  const cols = options.cols ?? Math.min(3, Math.max(1, panels.length));
  const rows = Math.ceil(panels.length / cols);
  const pw = options.panelWidth ?? 380;
  const ph = options.panelHeight ?? 360;
  const totalW = cols * pw;
  const totalH = rows * ph;
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}" role="img">`,
    `<rect width="${totalW}" height="${totalH}" fill="${options.background ?? "#050811"}"/>`,
  ];
  const rawBbox = mergeBBoxes(layer.features.map((f) => f.bbox));
  const proj = getProjection("albers-morocco");
  const corners: LngLat[] = [
    [rawBbox[0], rawBbox[1]], [rawBbox[2], rawBbox[1]],
    [rawBbox[0], rawBbox[3]], [rawBbox[2], rawBbox[3]],
  ];
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const c of corners) {
    const p = proj.project(c);
    if (p[0] < minX) minX = p[0];
    if (p[0] > maxX) maxX = p[0];
    if (p[1] < minY) minY = p[1];
    if (p[1] > maxY) maxY = p[1];
  }

  panels.forEach((panel, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const tx = col * pw;
    const ty = row * ph;
    const theme = getTheme(panel.theme ?? "obsidian");
    const vals = layer.features.map((f) => panel.values[f.meta.code] ?? 0);
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    const span = hi - lo || 1;
    const pad = 26;
    const scale = Math.min((pw - pad * 2) / (maxX - minX || 1), (ph - 62 - pad) / (maxY - minY || 1));
    const ox = pad + ((pw - pad * 2) - (maxX - minX) * scale) * 0.5;
    const oy = 46 + ((ph - 62 - pad) - (maxY - minY) * scale) * 0.5;

    parts.push(`<g transform="translate(${tx}, ${ty})">`);
    parts.push(`<rect x="6" y="6" width="${pw - 12}" height="${ph - 12}" rx="12" fill="${theme.background}" stroke="${theme.gridColor}" stroke-width="1"/>`);
    parts.push(`<text x="20" y="30" font-family="ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="700" fill="${theme.labelColor}">${esc(panel.title)}</text>`);
    for (const f of layer.features) {
      const v = panel.values[f.meta.code] ?? lo;
      const t = (v - lo) / span;
      const rIdx = Math.min(theme.ramp.length - 1, Math.floor(t * theme.ramp.length));
      let d = "";
      for (const poly of f.polygons) {
        for (const ring of poly) {
          for (let i = 0; i < ring.length; i++) {
            const p = proj.project(ring[i]!);
            const sx = ox + (p[0] - minX) * scale;
            const sy = oy + (p[1] - minY) * scale;
            d += `${i === 0 ? "M" : "L"}${sx.toFixed(1)},${sy.toFixed(1)}`;
          }
          d += "Z";
        }
      }
      parts.push(`<path d="${d}" fill="${theme.ramp[rIdx]!}" stroke="${theme.background}" stroke-width="0.6" fill-rule="evenodd"/>`);
    }
    parts.push(`</g>`);
  });

  parts.push(`</svg>`);
  return parts.join("");
}
