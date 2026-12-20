import { escapeXml, resolveTheme, type ChartTheme, type ChartThemeName } from "./scales.js";

export interface KpiCard {
  readonly label: string;
  readonly value: string;
  readonly delta?: string;
  readonly trend?: "up" | "down" | "flat";
}

export interface DashboardPanel {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly svg: string;
}

export interface ExecutiveDashboardOptions {
  readonly width?: number;
  readonly height?: number;
  readonly title: string;
  readonly subtitle?: string;
  readonly badge?: string;
  readonly footer?: string;
  readonly kpis?: readonly KpiCard[];
  readonly panels: readonly DashboardPanel[];
  readonly theme?: ChartThemeName | ChartTheme;
}

/** Compose multiple SVG chart panels and KPI cards into one publication-ready executive SVG poster. */
export function composeExecutiveDashboard(options: ExecutiveDashboardOptions): string {
  const theme = resolveTheme(options.theme);
  const width = options.width ?? 1400;
  const height = options.height ?? 900;
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="${escapeXml(theme.fontFamily)}">`,
    `<rect width="${width}" height="${height}" fill="${theme.bg}"/>`,
    `<rect x="0" y="0" width="${width}" height="4" fill="${theme.accent}"/>`,
    `<text x="36" y="48" fill="${theme.text}" font-size="28" font-weight="800" letter-spacing="-0.02em">${escapeXml(options.title)}</text>`,
  ];

  if (options.subtitle) {
    parts.push(`<text x="36" y="72" fill="${theme.muted}" font-size="14">${escapeXml(options.subtitle)}</text>`);
  }
  if (options.badge) {
    const bw = Math.max(92, options.badge.length * 7.8 + 24);
    parts.push(`<rect x="${width - 36 - bw}" y="26" width="${bw}" height="28" rx="14" fill="${theme.surface}" stroke="${theme.accent}" stroke-width="1.2"/>`);
    parts.push(`<text x="${width - 36 - bw / 2}" y="44" fill="${theme.accent}" font-size="11.5" font-weight="700" text-anchor="middle">${escapeXml(options.badge)}</text>`);
  }

  // KPI strip
  if (options.kpis && options.kpis.length > 0) {
    const gap = 16;
    const cardW = (width - 72 - gap * (options.kpis.length - 1)) / options.kpis.length;
    options.kpis.forEach((kpi, idx) => {
      const kx = 36 + idx * (cardW + gap);
      const ky = 94;
      parts.push(`<rect x="${kx.toFixed(1)}" y="${ky}" width="${cardW.toFixed(1)}" height="82" rx="10" fill="${theme.surface}" stroke="${theme.grid}"/>`);
      parts.push(`<text x="${(kx + 18).toFixed(1)}" y="${ky + 26}" fill="${theme.muted}" font-size="11" font-weight="600">${escapeXml(kpi.label.toUpperCase())}</text>`);
      parts.push(`<text x="${(kx + 18).toFixed(1)}" y="${ky + 58}" fill="${theme.text}" font-size="24" font-weight="800">${escapeXml(kpi.value)}</text>`);
      if (kpi.delta) {
        const dc = kpi.trend === "up" ? theme.positive : kpi.trend === "down" ? theme.negative : theme.muted;
        parts.push(`<text x="${(kx + cardW - 18).toFixed(1)}" y="${ky + 58}" fill="${dc}" font-size="12" font-weight="700" text-anchor="end">${escapeXml(kpi.delta)}</text>`);
      }
    });
  }

  // Embedded sub-panels (strip inner xml declaration if present; wrap in nested <svg>)
  for (const panel of options.panels) {
    const cleaned = panel.svg.replace(/^<\?xml[^>]*>\s*/i, "");
    const inner = cleaned.replace(/^<svg\b[^>]*>/i, "").replace(/<\/svg>\s*$/i, "");
    const vbMatch = /viewBox="([^"]+)"/.exec(cleaned);
    const vb = vbMatch?.[1] ?? `0 0 ${panel.width} ${panel.height}`;
    parts.push(
      `<g transform="translate(${panel.x}, ${panel.y})">` +
        `<rect x="-1" y="-1" width="${panel.width + 2}" height="${panel.height + 2}" rx="11" fill="none" stroke="${theme.grid}"/>` +
        `<svg width="${panel.width}" height="${panel.height}" viewBox="${vb}" preserveAspectRatio="xMidYMid meet">${inner}</svg>` +
        `</g>`
    );
  }

  if (options.footer) {
    parts.push(`<line x1="36" y1="${height - 42}" x2="${width - 36}" y2="${height - 42}" stroke="${theme.grid}"/>`);
    parts.push(`<text x="36" y="${height - 20}" fill="${theme.muted}" font-size="11">${escapeXml(options.footer)}</text>`);
    parts.push(`<text x="${width - 36}" y="${height - 20}" fill="${theme.muted}" font-size="11" text-anchor="end">Generated offline by @kharta/charts</text>`);
  }

  parts.push("</svg>");
  return parts.join("\n");
}
