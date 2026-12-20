import {
  escapeXml,
  formatCompact,
  resolveTheme,
  svgArcPath,
  wrapSvgHeader,
  type ChartTheme,
  type ChartThemeName,
} from "./scales.js";

export interface DonutSlice {
  readonly label: string;
  readonly value: number;
  readonly color?: string;
}

export interface DonutChartOptions {
  readonly width?: number;
  readonly height?: number;
  readonly title?: string;
  readonly subtitle?: string;
  readonly centerLabel?: string;
  readonly centerValue?: string;
  readonly innerRatio?: number;
  readonly theme?: ChartThemeName | ChartTheme;
  readonly suffix?: string;
  readonly standalone?: boolean;
}

/** Render a publication-grade ring/donut sector chart SVG with side legend. */
export function renderDonutChart(
  slices: readonly DonutSlice[],
  options: DonutChartOptions = {}
): string {
  const theme = resolveTheme(options.theme);
  const width = options.width ?? 560;
  const height = options.height ?? 320;
  const headerTop = options.title ? (options.subtitle ? 72 : 54) : 20;
  const innerH = height - headerTop - 20;
  const radius = Math.min(width * 0.25, innerH * 0.44);
  const innerRadius = radius * (options.innerRatio ?? 0.58);
  const cx = 24 + radius + 16;
  const cy = headerTop + innerH / 2;
  const total = slices.reduce((s, d) => s + Math.max(0, d.value), 0) || 1;
  const suffix = options.suffix ?? "";

  const parts: string[] = [
    wrapSvgHeader(width, height, theme, options.title, options.subtitle, {
      standalone: options.standalone ?? true,
    }),
  ];

  let angle = -Math.PI / 2;
  slices.forEach((slice, i) => {
    const val = Math.max(0, slice.value);
    const sweep = (val / total) * Math.PI * 2;
    const fill = slice.color ?? theme.palette[i % theme.palette.length]!;
    if (sweep > 0.002) {
      const path = svgArcPath(cx, cy, innerRadius, radius, angle, angle + sweep);
      const pct = ((val / total) * 100).toFixed(1);
      parts.push(`<path d="${path}" fill="${fill}" stroke="${theme.bg}" stroke-width="2"><title>${escapeXml(slice.label)}: ${escapeXml(formatCompact(val, suffix))} (${pct}%)</title></path>`);
    }
    angle += sweep;
  });

  const cVal = options.centerValue ?? formatCompact(total, suffix);
  parts.push(`<text x="${cx.toFixed(1)}" y="${(cy + 2).toFixed(1)}" fill="${theme.text}" font-size="18" font-weight="800" text-anchor="middle">${escapeXml(cVal)}</text>`);
  if (options.centerLabel) {
    parts.push(`<text x="${cx.toFixed(1)}" y="${(cy + 20).toFixed(1)}" fill="${theme.muted}" font-size="10.5" text-anchor="middle">${escapeXml(options.centerLabel)}</text>`);
  }

  // Right-hand legend
  const lx = cx + radius + 34;
  const startY = Math.max(headerTop + 14, cy - (slices.length * 24) / 2);
  slices.forEach((slice, i) => {
    const fill = slice.color ?? theme.palette[i % theme.palette.length]!;
    const y = startY + i * 24;
    const pct = ((Math.max(0, slice.value) / total) * 100).toFixed(1);
    parts.push(`<rect x="${lx.toFixed(1)}" y="${y}" width="11" height="11" rx="2.5" fill="${fill}"/>`);
    parts.push(`<text x="${(lx + 18).toFixed(1)}" y="${y + 10}" fill="${theme.text}" font-size="11.5">${escapeXml(slice.label.slice(0, 22))}</text>`);
    parts.push(`<text x="${width - 24}" y="${y + 10}" fill="${theme.muted}" font-size="11" font-weight="600" text-anchor="end">${pct}%</text>`);
  });

  parts.push("</svg>");
  return parts.join("\n");
}

/** Render a compact inline area sparkline SVG. */
export function renderSparkline(
  values: readonly number[],
  options: { width?: number; height?: number; color?: string; fill?: boolean; theme?: ChartThemeName | ChartTheme } = {}
): string {
  const theme = resolveTheme(options.theme);
  const w = options.width ?? 160;
  const h = options.height ?? 38;
  const color = options.color ?? theme.palette[0]!;
  if (values.length === 0) return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"></svg>`;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => {
    const x = values.length === 1 ? w / 2 : (i / (values.length - 1)) * (w - 6) + 3;
    const y = h - 4 - ((v - min) / span) * (h - 8);
    return [x, y] as const;
  });
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1]!;
  const area = options.fill === false
    ? ""
    : `<polygon points="3,${h - 2} ${line} ${last[0].toFixed(1)},${h - 2}" fill="${color}" fill-opacity="0.18"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${area}<polyline points="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="2.8" fill="${color}"/></svg>`;
}
