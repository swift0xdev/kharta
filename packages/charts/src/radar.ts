import {
  escapeXml,
  polarToCartesian,
  resolveTheme,
  wrapSvgHeader,
  type ChartTheme,
  type ChartThemeName,
} from "./scales.js";

export interface RadarSeries {
  readonly name: string;
  readonly values: readonly number[];
  readonly color?: string;
}

export interface RadarChartOptions {
  readonly width?: number;
  readonly height?: number;
  readonly title?: string;
  readonly subtitle?: string;
  readonly axes: readonly string[];
  readonly maxValues?: readonly number[];
  readonly rings?: number;
  readonly theme?: ChartThemeName | ChartTheme;
  readonly standalone?: boolean;
}

/** Render a multi-axis spider/radar chart SVG comparing 1..4 profiles (e.g. Moroccan regions). */
export function renderRadarChart(
  series: readonly RadarSeries[],
  options: RadarChartOptions
): string {
  const theme = resolveTheme(options.theme);
  const width = options.width ?? 560;
  const height = options.height ?? 440;
  const headerTop = options.title ? (options.subtitle ? 72 : 54) : 20;
  const cx = width / 2;
  const cy = headerTop + (height - headerTop - 52) / 2;
  const radius = Math.min(width * 0.31, (height - headerTop - 88) * 0.44);
  const n = Math.max(3, options.axes.length);
  const rings = options.rings ?? 4;

  const maxPerAxis = options.axes.map((_, i) => {
    const explicit = options.maxValues?.[i];
    if (explicit !== undefined && explicit > 0) return explicit;
    const peak = Math.max(...series.map((s) => Math.max(0, s.values[i] ?? 0)), 1);
    return peak;
  });

  const parts: string[] = [
    wrapSvgHeader(width, height, theme, options.title, options.subtitle, {
      standalone: options.standalone ?? true,
    }),
  ];

  // Concentric polygon grid
  for (let r = 1; r <= rings; r++) {
    const rr = (radius * r) / rings;
    const pts: string[] = [];
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (Math.PI * 2 * i) / n;
      const [px, py] = polarToCartesian(cx, cy, rr, ang);
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    parts.push(`<polygon points="${pts.join(" ")}" fill="none" stroke="${theme.grid}" stroke-width="${r === rings ? 1.4 : 1}"/>`);
  }

  // Spokes + labels
  for (let i = 0; i < options.axes.length; i++) {
    const ang = -Math.PI / 2 + (Math.PI * 2 * i) / options.axes.length;
    const [px, py] = polarToCartesian(cx, cy, radius, ang);
    const [lx, ly] = polarToCartesian(cx, cy, radius + 22, ang);
    parts.push(`<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="${theme.grid}"/>`);
    const anchor = Math.abs(Math.cos(ang)) < 0.2 ? "middle" : Math.cos(ang) > 0 ? "start" : "end";
    parts.push(`<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" fill="${theme.text}" font-size="11" font-weight="600" text-anchor="${anchor}">${escapeXml(options.axes[i]!)}</text>`);
  }

  // Series polygons
  series.forEach((s, si) => {
    const color = s.color ?? theme.palette[si % theme.palette.length]!;
    const pts: string[] = [];
    const dots: string[] = [];
    for (let i = 0; i < options.axes.length; i++) {
      const ang = -Math.PI / 2 + (Math.PI * 2 * i) / options.axes.length;
      const v = Math.max(0, s.values[i] ?? 0);
      const ratio = Math.min(1, v / (maxPerAxis[i] || 1));
      const [px, py] = polarToCartesian(cx, cy, radius * ratio, ang);
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
      dots.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.4" fill="${color}" stroke="${theme.bg}" stroke-width="1.2"><title>${escapeXml(s.name)} · ${escapeXml(options.axes[i]!)}: ${v}</title></circle>`);
    }
    parts.push(`<polygon points="${pts.join(" ")}" fill="${color}" fill-opacity="0.2" stroke="${color}" stroke-width="2.2" stroke-linejoin="round"/>`);
    parts.push(...dots);
  });

  // Bottom legend
  const legendSpacing = Math.min(170, (width - 48) / Math.max(1, series.length));
  const totalLW = legendSpacing * series.length;
  const startLX = (width - totalLW) / 2;
  series.forEach((s, si) => {
    const color = s.color ?? theme.palette[si % theme.palette.length]!;
    const x = startLX + si * legendSpacing;
    parts.push(`<rect x="${x.toFixed(1)}" y="${height - 28}" width="11" height="11" rx="2.5" fill="${color}"/>`);
    parts.push(`<text x="${(x + 16).toFixed(1)}" y="${height - 18}" fill="${theme.text}" font-size="11.5">${escapeXml(s.name)}</text>`);
  });

  parts.push("</svg>");
  return parts.join("\n");
}
