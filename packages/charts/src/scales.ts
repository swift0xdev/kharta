/** Shared SVG primitives, color themes, scales, and number formatters for @kharta/charts. */

export type ChartThemeName = "obsidian" | "atlas" | "fes" | "marrakech" | "paper";

export interface ChartTheme {
  readonly name: ChartThemeName;
  readonly bg: string;
  readonly surface: string;
  readonly grid: string;
  readonly axis: string;
  readonly text: string;
  readonly muted: string;
  readonly positive: string;
  readonly negative: string;
  readonly neutral: string;
  readonly accent: string;
  readonly palette: readonly string[];
  readonly fontFamily: string;
}

export const CHART_THEMES: Readonly<Record<ChartThemeName, ChartTheme>> = {
  obsidian: {
    name: "obsidian",
    bg: "#090b10",
    surface: "#121621",
    grid: "#1e2638",
    axis: "#334155",
    text: "#f1f5f9",
    muted: "#94a3b8",
    positive: "#10b981",
    negative: "#ef4444",
    neutral: "#64748b",
    accent: "#d4af37",
    palette: ["#00a896", "#d4af37", "#3b82f6", "#f97316", "#a855f7", "#ef4444", "#22c55e", "#06b6d4"],
    fontFamily: "Inter, 'Segoe UI', system-ui, -apple-system, sans-serif",
  },
  atlas: {
    name: "atlas",
    bg: "#f8f6f0",
    surface: "#ffffff",
    grid: "#e2ddd0",
    axis: "#b8b09a",
    text: "#1c2434",
    muted: "#5b6472",
    positive: "#0f766e",
    negative: "#b91c1c",
    neutral: "#6b7280",
    accent: "#1e40af",
    palette: ["#1e40af", "#0f766e", "#c2410c", "#b45309", "#6d28d9", "#be123c", "#15803d", "#0369a1"],
    fontFamily: "Inter, 'Segoe UI', system-ui, -apple-system, sans-serif",
  },
  fes: {
    name: "fes",
    bg: "#f4f6fa",
    surface: "#ffffff",
    grid: "#dce3f0",
    axis: "#94a3b8",
    text: "#0f172a",
    muted: "#475569",
    positive: "#047857",
    negative: "#dc2626",
    neutral: "#64748b",
    accent: "#1d4ed8",
    palette: ["#1e3a8a", "#0d9488", "#0284c7", "#d97706", "#334155", "#059669", "#4f46e5", "#64748b"],
    fontFamily: "Inter, 'Segoe UI', system-ui, -apple-system, sans-serif",
  },
  marrakech: {
    name: "marrakech",
    bg: "#1b1110",
    surface: "#281917",
    grid: "#3d2622",
    axis: "#69413a",
    text: "#fef3c7",
    muted: "#d6b9a3",
    positive: "#34d399",
    negative: "#fb7185",
    neutral: "#a8a29e",
    accent: "#f59e0b",
    palette: ["#e15b38", "#f59e0b", "#14b8a6", "#f43f5e", "#eab308", "#84cc16", "#38bdf8", "#c084fc"],
    fontFamily: "Inter, 'Segoe UI', system-ui, -apple-system, sans-serif",
  },
  paper: {
    name: "paper",
    bg: "#ffffff",
    surface: "#f8fafc",
    grid: "#e2e8f0",
    axis: "#94a3b8",
    text: "#0f172a",
    muted: "#64748b",
    positive: "#059669",
    negative: "#dc2626",
    neutral: "#475569",
    accent: "#111827",
    palette: ["#111827", "#334155", "#0f766e", "#b45309", "#1d4ed8", "#9f1239", "#4338ca", "#15803d"],
    fontFamily: "Inter, 'Segoe UI', system-ui, -apple-system, sans-serif",
  },
};

export function resolveTheme(theme?: ChartThemeName | ChartTheme): ChartTheme {
  if (!theme) return CHART_THEMES.obsidian;
  if (typeof theme === "string") return CHART_THEMES[theme] ?? CHART_THEMES.obsidian;
  return theme;
}

export function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export interface LinearScale {
  (value: number): number;
  readonly domain: readonly [number, number];
  readonly range: readonly [number, number];
  readonly ticks: (count?: number) => number[];
}

export function niceNum(range: number, round: boolean): number {
  if (range <= 0 || !Number.isFinite(range)) return 1;
  const exp = Math.floor(Math.log10(range));
  const f = range / Math.pow(10, exp);
  let nf: number;
  if (round) {
    if (f < 1.5) nf = 1;
    else if (f < 3) nf = 2;
    else if (f < 7) nf = 5;
    else nf = 10;
  } else {
    if (f <= 1) nf = 1;
    else if (f <= 2) nf = 2;
    else if (f <= 5) nf = 5;
    else nf = 10;
  }
  return nf * Math.pow(10, exp);
}

export function niceTicks(min: number, max: number, targetCount = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0];
  if (min === max) {
    if (min === 0) return [0, 1];
    const pad = Math.abs(min) * 0.25;
    min -= pad;
    max += pad;
  }
  const range = niceNum(max - min, false);
  const step = niceNum(range / Math.max(1, targetCount - 1), true);
  const graphMin = Math.floor(min / step) * step;
  const graphMax = Math.ceil(max / step) * step;
  const out: number[] = [];
  for (let v = graphMin; v <= graphMax + step * 0.5; v += step) {
    out.push(Number(v.toFixed(10)));
    if (out.length > 50) break;
  }
  return out;
}

export function createLinearScale(
  domain: readonly [number, number],
  range: readonly [number, number]
): LinearScale {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const span = d1 - d0 || 1;
  const fn = ((v: number) => r0 + ((v - d0) / span) * (r1 - r0)) as LinearScale;
  Object.defineProperty(fn, "domain", { value: domain });
  Object.defineProperty(fn, "range", { value: range });
  Object.defineProperty(fn, "ticks", { value: (count = 5) => niceTicks(d0, d1, count) });
  return fn;
}

export function formatCompact(value: number, suffix = ""): string {
  if (!Number.isFinite(value)) return `0${suffix}`;
  const abs = Math.abs(value);
  let body: string;
  if (abs >= 1_000_000_000) body = `${(value / 1_000_000_000).toFixed(2).replace(/\.00$/, "")}B`;
  else if (abs >= 1_000_000) body = `${(value / 1_000_000).toFixed(2).replace(/\.00$/, "")}M`;
  else if (abs >= 1_000) body = `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  else if (Number.isInteger(value)) body = String(value);
  else body = value.toFixed(abs >= 100 ? 0 : abs >= 10 ? 1 : 2);
  return `${body}${suffix}`;
}

export function polarToCartesian(cx: number, cy: number, radius: number, angleRad: number): [number, number] {
  return [cx + radius * Math.cos(angleRad), cy + radius * Math.sin(angleRad)];
}

export function svgArcPath(
  cx: number,
  cy: number,
  innerRadius: number,
  outerRadius: number,
  startAngle: number,
  endAngle: number
): string {
  const delta = Math.min(Math.PI * 2 - 1e-4, Math.max(0, endAngle - startAngle));
  const ea = startAngle + delta;
  const large = delta > Math.PI ? 1 : 0;
  const [x1, y1] = polarToCartesian(cx, cy, outerRadius, startAngle);
  const [x2, y2] = polarToCartesian(cx, cy, outerRadius, ea);
  if (innerRadius <= 0.01) {
    return `M ${cx.toFixed(2)} ${cy.toFixed(2)} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${outerRadius.toFixed(2)} ${outerRadius.toFixed(2)} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
  }
  const [x3, y3] = polarToCartesian(cx, cy, innerRadius, ea);
  const [x4, y4] = polarToCartesian(cx, cy, innerRadius, startAngle);
  return [
    `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
    `A ${outerRadius.toFixed(2)} ${outerRadius.toFixed(2)} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    `L ${x3.toFixed(2)} ${y3.toFixed(2)}`,
    `A ${innerRadius.toFixed(2)} ${innerRadius.toFixed(2)} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
    "Z",
  ].join(" ");
}

export function wrapSvgHeader(
  width: number,
  height: number,
  theme: ChartTheme,
  title?: string,
  subtitle?: string,
  options: { standalone?: boolean; borderRadius?: number } = {}
): string {
  const r = options.borderRadius ?? 10;
  const standalone = options.standalone ?? true;
  const xmlns = standalone ? ' xmlns="http://www.w3.org/2000/svg"' : "";
  const lines = [
    `<svg${xmlns} viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="${escapeXml(theme.fontFamily)}">`,
    `<rect width="${width}" height="${height}" rx="${r}" fill="${theme.bg}"/>`,
  ];
  if (title) {
    lines.push(
      `<text x="24" y="34" fill="${theme.text}" font-size="18" font-weight="700" letter-spacing="-0.01em">${escapeXml(title)}</text>`
    );
  }
  if (subtitle) {
    lines.push(
      `<text x="24" y="${title ? 54 : 34}" fill="${theme.muted}" font-size="12">${escapeXml(subtitle)}</text>`
    );
  }
  return lines.join("\n");
}
