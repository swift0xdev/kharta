import {
  getProjection,
  greatCircleArc,
  mergeBBoxes,
  polygonLabelPoint,
  type BBox,
  type KhbLayer,
  type LngLat,
  type Point2D,
  type ProjectionId,
} from "@kharta/core";
import { buildColorScale, type ScaleMode } from "./scales.js";
import { getTheme, type KhartaTheme, type ThemeId } from "./themes.js";

export interface MapArc {
  from: LngLat;
  to: LngLat;
  value?: number;
  label?: string;
  color?: string;
}

export interface MapMarker {
  coord: LngLat;
  label?: string;
  radius?: number;
  color?: string;
}

export interface RenderSvgOptions {
  width?: number;
  height?: number;
  padding?: number;
  projection?: ProjectionId;
  theme?: ThemeId | KhartaTheme;
  title?: string;
  subtitle?: string;
  /** Key-value choropleth data keyed by HCP code (region/province/commune). */
  values?: Record<string, number>;
  scaleMode?: ScaleMode;
  formatValue?: (val: number) => string;
  showLabels?: boolean;
  labelLang?: "fr" | "ar" | "zgh";
  showLegend?: boolean;
  showGrid?: boolean;
  showZelligePattern?: boolean;
  showAttribution?: boolean;
  arcs?: readonly MapArc[];
  markers?: readonly MapMarker[];
  highlightCodes?: readonly string[];
  className?: string;
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function defaultFormat(v: number): string {
  if (Math.abs(v) >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (Math.abs(v) >= 1_000) return `${(v / 1_000).toFixed(0)}k`;
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

/**
 * Pure SSR-safe SVG map renderer for any Kharta layer (national, region, province, commune).
 * Works identically in Node.js, Bun, Next.js SSR, PDF pipelines, and browsers.
 */
export function renderSvg(layer: KhbLayer, options: RenderSvgOptions = {}): string {
  const width = options.width ?? 900;
  const height = options.height ?? 760;
  const padding = options.padding ?? 44;
  const headerH = options.title || options.subtitle ? 58 : 0;
  const footerH = options.showAttribution === false ? 0 : 26;
  const theme = getTheme(options.theme ?? "obsidian");
  const proj = getProjection(options.projection ?? "albers-morocco");
  const formatValue = options.formatValue ?? defaultFormat;
  const labelLang = options.labelLang ?? "fr";

  // Compute projected bounding box across all layer features
  const allBoxes: BBox[] = layer.features.map((f) => f.bbox);
  const rawBbox = mergeBBoxes(allBoxes);
  const corners: LngLat[] = [
    [rawBbox[0], rawBbox[1]],
    [rawBbox[2], rawBbox[1]],
    [rawBbox[0], rawBbox[3]],
    [rawBbox[2], rawBbox[3]],
    [(rawBbox[0] + rawBbox[2]) * 0.5, rawBbox[1]],
    [(rawBbox[0] + rawBbox[2]) * 0.5, rawBbox[3]],
  ];

  let pMinX = Infinity;
  let pMinY = Infinity;
  let pMaxX = -Infinity;
  let pMaxY = -Infinity;
  for (const c of corners) {
    const pt = proj.project(c);
    if (pt[0] < pMinX) pMinX = pt[0];
    if (pt[0] > pMaxX) pMaxX = pt[0];
    if (pt[1] < pMinY) pMinY = pt[1];
    if (pt[1] > pMaxY) pMaxY = pt[1];
  }
  const pW = pMaxX - pMinX || 1;
  const pH = pMaxY - pMinY || 1;
  const availW = Math.max(40, width - padding * 2);
  const availH = Math.max(40, height - headerH - footerH - padding * 2);
  const fitScale = Math.min(availW / pW, availH / pH);
  const offsetX = padding + (availW - pW * fitScale) * 0.5;
  const offsetY = headerH + padding + (availH - pH * fitScale) * 0.5;

  const projectToScreen = (coord: LngLat): Point2D => {
    const p = proj.project(coord);
    // Flip Y for SVG if projection is Y-up (Mercator / Merchich LCC)
    const yIsUp =
      proj.id === "mercator" ||
      proj.id.startsWith("epsg:");
    const sx = offsetX + (p[0] - pMinX) * fitScale;
    const sy = yIsUp
      ? offsetY + (pMaxY - p[1]) * fitScale
      : offsetY + (p[1] - pMinY) * fitScale;
    return [sx, sy];
  };

  // Build choropleth scale
  const metricValues = options.values
    ? layer.features
        .map((f) => options.values![f.meta.code])
        .filter((v): v is number => v !== undefined && Number.isFinite(v))
    : [];
  const palette = options.scaleMode === "diverging" ? theme.diverging : theme.ramp;
  const scale = buildColorScale(
    metricValues,
    palette,
    options.scaleMode ?? "jenks",
    theme.landFill
  );
  const highlights = new Set(options.highlightCodes ?? []);

  const parts: string[] = [];
  const cls = options.className ? ` class="${escapeXml(options.className)}"` : "";
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img"${cls} aria-label="${escapeXml(options.title ?? "Kharta Morocco map")}">`
  );
  parts.push(`<title>${escapeXml(options.title ?? "Morocco — Kharta Map")}</title>`);

  // Defs: background gradient, subtle zellige geometric pattern, glow filter
  parts.push("<defs>");
  parts.push(
    `<radialGradient id="kh-bg" cx="50%" cy="42%" r="72%"><stop offset="0%" stop-color="${theme.backgroundAccent}"/><stop offset="100%" stop-color="${theme.background}"/></radialGradient>`
  );
  parts.push(
    `<filter id="kh-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`
  );
  if (options.showZelligePattern || theme.id === "zellige") {
    // Clean 8-point Moroccan star rosette motif tile
    parts.push(
      `<pattern id="kh-zellige" width="48" height="48" patternUnits="userSpaceOnUse" patternTransform="rotate(0)">` +
        `<path d="M24 2 L30 18 L46 24 L30 30 L24 46 L18 30 L2 24 L18 18 Z" fill="none" stroke="${theme.gridColor}" stroke-width="0.6" stroke-opacity="0.45"/>` +
        `<rect x="10" y="10" width="28" height="28" fill="none" stroke="${theme.gridColor}" stroke-width="0.45" stroke-opacity="0.32" transform="rotate(45 24 24)"/>` +
      `</pattern>`
    );
  }
  parts.push("</defs>");

  // Background
  parts.push(`<rect width="${width}" height="${height}" fill="url(#kh-bg)"/>`);
  if (options.showZelligePattern || theme.id === "zellige") {
    parts.push(`<rect width="${width}" height="${height}" fill="url(#kh-zellige)"/>`);
  }

  // Subtle lat/lon graticule
  if (options.showGrid !== false) {
    parts.push(`<g stroke="${theme.gridColor}" stroke-width="0.5" stroke-opacity="0.38" fill="none">`);
    for (let lon = -18; lon <= 0; lon += 3) {
      let d = "";
      for (let lat = 20; lat <= 36; lat += 1) {
        const [x, y] = projectToScreen([lon, lat]);
        d += `${d ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
      }
      parts.push(`<path d="${d}"/>`);
    }
    for (let lat = 21; lat <= 36; lat += 3) {
      let d = "";
      for (let lon = -18; lon <= 0; lon += 1) {
        const [x, y] = projectToScreen([lon, lat]);
        d += `${d ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
      }
      parts.push(`<path d="${d}"/>`);
    }
    parts.push("</g>");
  }

  // Feature polygons
  parts.push(`<g data-layer="${layer.level}">`);
  for (const feat of layer.features) {
    const val = options.values?.[feat.meta.code];
    const isHl = highlights.has(feat.meta.code);
    const fill = isHl ? theme.landHover : options.values ? scale.getColor(val) : theme.landFill;
    let d = "";
    for (const poly of feat.polygons) {
      for (const ring of poly) {
        for (let i = 0; i < ring.length; i++) {
          const [sx, sy] = projectToScreen(ring[i]!);
          d += `${i === 0 ? "M" : "L"}${sx.toFixed(1)},${sy.toFixed(1)}`;
        }
        d += "Z";
      }
    }
    const label =
      labelLang === "ar"
        ? feat.meta.name.ar
        : labelLang === "zgh"
          ? (feat.meta.name.zgh ?? feat.meta.name.fr)
          : feat.meta.name.fr;
    const tip = val !== undefined ? `${label}: ${formatValue(val)}` : label;
    parts.push(
      `<path d="${d}" fill="${fill}" fill-rule="evenodd" stroke="${isHl ? theme.labelColor : theme.stroke}" stroke-width="${isHl ? theme.strokeWidth * 1.9 : theme.strokeWidth}" stroke-linejoin="round" data-code="${escapeXml(feat.meta.code)}"><title>${escapeXml(tip)}</title></path>`
    );
  }
  parts.push("</g>");

  // Flow arcs
  if (options.arcs && options.arcs.length > 0) {
    parts.push(`<g fill="none" stroke-linecap="round" filter="url(#kh-glow)">`);
    for (const arc of options.arcs) {
      const pts = greatCircleArc(arc.from, arc.to, 24).map(projectToScreen);
      const start = pts[0]!;
      const end = pts[pts.length - 1]!;
      const mx = (start[0] + end[0]) * 0.5;
      const my = (start[1] + end[1]) * 0.5 - Math.hypot(end[0] - start[0], end[1] - start[1]) * 0.22;
      const col = arc.color ?? theme.arcColor;
      const sw = arc.value ? Math.max(1.2, Math.min(4.2, Math.log10(arc.value + 10) * 0.9)) : 1.8;
      parts.push(
        `<path d="M${start[0].toFixed(1)},${start[1].toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${end[0].toFixed(1)},${end[1].toFixed(1)}" stroke="${col}" stroke-width="${sw.toFixed(2)}" stroke-opacity="0.88"/>`
      );
    }
    parts.push("</g>");
  }

  // Point markers
  if (options.markers && options.markers.length > 0) {
    parts.push("<g>");
    for (const m of options.markers) {
      const [x, y] = projectToScreen(m.coord);
      const r = m.radius ?? 4;
      const c = m.color ?? theme.markerColor;
      parts.push(
        `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 1.9).toFixed(1)}" fill="${c}" fill-opacity="0.22"/>` +
          `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${c}" stroke="${theme.background}" stroke-width="1.2"/>`
      );
      if (m.label) {
        parts.push(
          `<text x="${(x + r + 5).toFixed(1)}" y="${(y + 3.5).toFixed(1)}" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="600" fill="${theme.labelColor}" stroke="${theme.labelHalo}" stroke-width="3" paint-order="stroke">${escapeXml(m.label)}</text>`
        );
      }
    }
    parts.push("</g>");
  }

  // Smart collision-culled region labels
  if (options.showLabels && layer.features.length <= 80) {
    const placed: Array<[number, number, number, number]> = [];
    const sorted = [...layer.features].sort(
      (a, b) => (b.meta.areaKm2 ?? 0) - (a.meta.areaKm2 ?? 0)
    );
    parts.push(
      `<g font-family="ui-sans-serif, system-ui, 'Segoe UI', Tahoma, sans-serif" text-anchor="middle" pointer-events="none">`
    );
    const fs = layer.level === "region" ? 11 : 8.5;
    for (const f of sorted) {
      const anchor = f.meta.centroid ?? polygonLabelPoint(f.polygons);
      const [x, y] = projectToScreen(anchor);
      const rawText =
        labelLang === "ar"
          ? f.meta.name.ar
          : labelLang === "zgh"
            ? (f.meta.name.zgh ?? f.meta.name.fr)
            : f.meta.name.fr;
      const short =
        layer.level === "region" && labelLang === "fr"
          ? rawText.split("-")[0]!.trim()
          : rawText;
      const estW = Math.max(30, short.length * (fs * 0.58));
      const estH = fs + 4;
      const box: [number, number, number, number] = [
        x - estW * 0.5,
        y - estH * 0.5,
        x + estW * 0.5,
        y + estH * 0.5,
      ];
      const overlaps = placed.some(
        (b) => box[0] <= b[2] && box[2] >= b[0] && box[1] <= b[3] && box[3] >= b[1]
      );
      if (overlaps) continue;
      placed.push(box);
      const dir = labelLang === "ar" ? ' direction="rtl"' : "";
      parts.push(
        `<text x="${x.toFixed(1)}" y="${(y + fs * 0.35).toFixed(1)}" font-size="${fs}" font-weight="600" fill="${theme.labelColor}" stroke="${theme.labelHalo}" stroke-width="3.2" stroke-linejoin="round" paint-order="stroke"${dir}>${escapeXml(short)}</text>`
      );
    }
    parts.push("</g>");
  }

  // Title / Subtitle header
  if (options.title || options.subtitle) {
    if (options.title) {
      parts.push(
        `<text x="28" y="34" font-family="ui-sans-serif, system-ui, sans-serif" font-size="20" font-weight="700" fill="${theme.labelColor}">${escapeXml(options.title)}</text>`
      );
    }
    if (options.subtitle) {
      parts.push(
        `<text x="28" y="52" font-family="ui-sans-serif, system-ui, sans-serif" font-size="12" fill="${theme.mutedText}">${escapeXml(options.subtitle)}</text>`
      );
    }
  }

  // Choropleth Legend
  if (options.showLegend !== false && scale.stops.length > 0) {
    const legW = Math.min(220, width - 56);
    const lx = 28;
    const ly = height - footerH - 36;
    const segW = legW / scale.stops.length;
    parts.push("<g>");
    scale.stops.forEach((s, i) => {
      parts.push(
        `<rect x="${(lx + i * segW).toFixed(1)}" y="${ly}" width="${segW.toFixed(1)}" height="9" fill="${s.color}" rx="${i === 0 || i === scale.stops.length - 1 ? 2 : 0}"/>`
      );
    });
    parts.push(
      `<text x="${lx}" y="${ly + 22}" font-family="ui-monospace, monospace" font-size="10" fill="${theme.mutedText}">${escapeXml(formatValue(scale.min))}</text>` +
        `<text x="${(lx + legW).toFixed(1)}" y="${ly + 22}" text-anchor="end" font-family="ui-monospace, monospace" font-size="10" fill="${theme.mutedText}">${escapeXml(formatValue(scale.max))}</text>`
    );
    parts.push("</g>");
  }

  // Attribution footer
  if (options.showAttribution !== false) {
    parts.push(
      `<text x="${width - 20}" y="${height - 10}" text-anchor="end" font-family="ui-monospace, monospace" font-size="9.5" fill="${theme.mutedText}">Kharta · © OpenStreetMap contributors (ODbL) · HCP RGPH 2024</text>`
    );
  }

  parts.push("</svg>");
  return parts.join("");
}
