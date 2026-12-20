import {
  createLinearScale,
  escapeXml,
  formatCompact,
  niceTicks,
  resolveTheme,
  wrapSvgHeader,
  type ChartTheme,
  type ChartThemeName,
} from "./scales.js";

export interface ScatterPoint {
  readonly x: number;
  readonly y: number;
  readonly label?: string;
  readonly size?: number;
  readonly color?: string;
}

export interface ScatterOptions {
  readonly width?: number;
  readonly height?: number;
  readonly title?: string;
  readonly subtitle?: string;
  readonly xLabel?: string;
  readonly yLabel?: string;
  readonly showRegression?: boolean;
  readonly showLabels?: boolean;
  readonly theme?: ChartThemeName | ChartTheme;
  readonly standalone?: boolean;
}

export interface RegressionStats {
  readonly slope: number;
  readonly intercept: number;
  readonly r2: number;
}

export function computeOlsRegression(points: readonly ScatterPoint[]): RegressionStats {
  const n = points.length;
  if (n < 2) return { slope: 0, intercept: points[0]?.y ?? 0, r2: 0 };
  const mx = points.reduce((s, p) => s + p.x, 0) / n;
  const my = points.reduce((s, p) => s + p.y, 0) / n;
  let num = 0;
  let den = 0;
  for (const p of points) {
    const dx = p.x - mx;
    num += dx * (p.y - my);
    den += dx * dx;
  }
  const slope = den === 0 ? 0 : num / den;
  const intercept = my - slope * mx;
  let ssTot = 0;
  let ssRes = 0;
  for (const p of points) {
    const pred = slope * p.x + intercept;
    ssTot += (p.y - my) ** 2;
    ssRes += (p.y - pred) ** 2;
  }
  const r2 = ssTot === 0 ? 1 : Math.max(0, 1 - ssRes / ssTot);
  return { slope, intercept, r2 };
}

/** Render an XY scatter plot SVG with optional OLS regression trendline and R² annotation. */
export function renderScatterChart(
  points: readonly ScatterPoint[],
  options: ScatterOptions = {}
): string {
  const theme = resolveTheme(options.theme);
  const width = options.width ?? 720;
  const height = options.height ?? 420;
  const headerTop = options.title ? (options.subtitle ? 74 : 56) : 28;
  const padL = 68;
  const padR = 28;
  const padB = 52;
  const innerW = Math.max(160, width - padL - padR);
  const innerH = Math.max(120, height - headerTop - padB);

  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const xTicks = niceTicks(Math.min(...xs, 0), Math.max(...xs, 1), 5);
  const yTicks = niceTicks(Math.min(...ys, 0), Math.max(...ys, 1), 5);
  const scaleX = createLinearScale([xTicks[0]!, xTicks[xTicks.length - 1]!], [padL, padL + innerW]);
  const scaleY = createLinearScale([yTicks[0]!, yTicks[yTicks.length - 1]!], [headerTop + innerH, headerTop]);

  const parts: string[] = [
    wrapSvgHeader(width, height, theme, options.title, options.subtitle, {
      standalone: options.standalone ?? true,
    }),
  ];

  for (const t of xTicks) {
    const tx = scaleX(t);
    parts.push(`<line x1="${tx.toFixed(1)}" y1="${headerTop}" x2="${tx.toFixed(1)}" y2="${headerTop + innerH}" stroke="${theme.grid}"/>`);
    parts.push(`<text x="${tx.toFixed(1)}" y="${headerTop + innerH + 18}" fill="${theme.muted}" font-size="10.5" text-anchor="middle">${escapeXml(formatCompact(t))}</text>`);
  }
  for (const t of yTicks) {
    const ty = scaleY(t);
    parts.push(`<line x1="${padL}" y1="${ty.toFixed(1)}" x2="${padL + innerW}" y2="${ty.toFixed(1)}" stroke="${theme.grid}"/>`);
    parts.push(`<text x="${padL - 8}" y="${ty + 4}" fill="${theme.muted}" font-size="10.5" text-anchor="end">${escapeXml(formatCompact(t))}</text>`);
  }

  if (options.showRegression !== false && points.length >= 2) {
    const reg = computeOlsRegression(points);
    const x0 = xTicks[0]!;
    const x1 = xTicks[xTicks.length - 1]!;
    const y0 = reg.slope * x0 + reg.intercept;
    const y1 = reg.slope * x1 + reg.intercept;
    parts.push(`<line x1="${scaleX(x0).toFixed(1)}" y1="${scaleY(y0).toFixed(1)}" x2="${scaleX(x1).toFixed(1)}" y2="${scaleY(y1).toFixed(1)}" stroke="${theme.accent}" stroke-width="2" stroke-dasharray="6 4"/>`);
    parts.push(`<text x="${padL + innerW - 8}" y="${headerTop + 18}" fill="${theme.accent}" font-size="11.5" font-weight="700" text-anchor="end">y = ${reg.slope.toFixed(2)}x + ${reg.intercept.toFixed(2)} · R² = ${reg.r2.toFixed(3)}</text>`);
  }

  points.forEach((p, idx) => {
    const cx = scaleX(p.x);
    const cy = scaleY(p.y);
    const r = p.size ?? 5.5;
    const fill = p.color ?? theme.palette[idx % theme.palette.length]!;
    parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="${fill}" fill-opacity="0.85" stroke="${theme.bg}" stroke-width="1.2"><title>${escapeXml(p.label ?? `(${p.x}, ${p.y})`)}</title></circle>`);
    if (options.showLabels && p.label) {
      parts.push(`<text x="${(cx + r + 4).toFixed(1)}" y="${(cy + 3.5).toFixed(1)}" fill="${theme.text}" font-size="10">${escapeXml(p.label.slice(0, 14))}</text>`);
    }
  });

  if (options.xLabel) {
    parts.push(`<text x="${padL + innerW / 2}" y="${height - 14}" fill="${theme.muted}" font-size="11.5" text-anchor="middle">${escapeXml(options.xLabel)}</text>`);
  }
  if (options.yLabel) {
    const my = headerTop + innerH / 2;
    parts.push(`<text x="16" y="${my.toFixed(1)}" fill="${theme.muted}" font-size="11.5" text-anchor="middle" transform="rotate(-90 16 ${my.toFixed(1)})">${escapeXml(options.yLabel)}</text>`);
  }

  parts.push("</svg>");
  return parts.join("\n");
}

/** Render a Lorenz inequality curve SVG with exact Gini coefficient badge. */
export function renderLorenzCurve(
  values: readonly number[],
  options: { width?: number; height?: number; title?: string; subtitle?: string; theme?: ChartThemeName | ChartTheme; standalone?: boolean } = {}
): string {
  const theme = resolveTheme(options.theme);
  const width = options.width ?? 480;
  const height = options.height ?? 420;
  const headerTop = options.title ? (options.subtitle ? 72 : 54) : 28;
  const padL = 56;
  const padR = 24;
  const padB = 46;
  const size = Math.min(width - padL - padR, height - headerTop - padB);
  const sorted = [...values].filter((v) => v >= 0).sort((a, b) => a - b);
  const total = sorted.reduce((a, b) => a + b, 0) || 1;
  const n = Math.max(1, sorted.length);

  const scaleX = createLinearScale([0, 1], [padL, padL + size]);
  const scaleY = createLinearScale([0, 1], [headerTop + size, headerTop]);

  const curvePts: Array<[number, number]> = [[0, 0]];
  let cum = 0;
  for (let i = 0; i < sorted.length; i++) {
    cum += sorted[i]!;
    curvePts.push([(i + 1) / n, cum / total]);
  }
  // Trapezoidal area under Lorenz curve -> Gini = 1 - 2*AUC
  let auc = 0;
  for (let i = 1; i < curvePts.length; i++) {
    const [x0, y0] = curvePts[i - 1]!;
    const [x1, y1] = curvePts[i]!;
    auc += (x1 - x0) * ((y0 + y1) / 2);
  }
  const gini = Math.max(0, Math.min(1, 1 - 2 * auc));

  const polyLine = curvePts.map(([x, y]) => `${scaleX(x).toFixed(1)},${scaleY(y).toFixed(1)}`).join(" ");
  const areaPath = `M ${scaleX(0).toFixed(1)} ${scaleY(0).toFixed(1)} ` +
    curvePts.map(([x, y]) => `L ${scaleX(x).toFixed(1)} ${scaleY(y).toFixed(1)}`).join(" ") +
    ` L ${scaleX(1).toFixed(1)} ${scaleY(1).toFixed(1)} Z`;

  return [
    wrapSvgHeader(width, height, theme, options.title ?? "Lorenz Inequality Curve", options.subtitle, {
      standalone: options.standalone ?? true,
    }),
    `<rect x="${padL}" y="${headerTop}" width="${size}" height="${size}" fill="${theme.surface}" stroke="${theme.grid}"/>`,
    `<line x1="${scaleX(0)}" y1="${scaleY(0)}" x2="${scaleX(1)}" y2="${scaleY(1)}" stroke="${theme.axis}" stroke-dasharray="5 4"/>`,
    `<path d="${areaPath}" fill="${theme.accent}" fill-opacity="0.18"/>`,
    `<polyline points="${polyLine}" fill="none" stroke="${theme.accent}" stroke-width="2.6"/>`,
    `<text x="${padL + 16}" y="${headerTop + 28}" fill="${theme.text}" font-size="14" font-weight="700">Gini = ${gini.toFixed(3)}</text>`,
    `<text x="${padL + size / 2}" y="${headerTop + size + 28}" fill="${theme.muted}" font-size="11" text-anchor="middle">Cumulative share of units</text>`,
    `<text x="${padL - 10}" y="${scaleY(1) + 4}" fill="${theme.muted}" font-size="10" text-anchor="end">100%</text>`,
    `<text x="${padL - 10}" y="${scaleY(0) + 4}" fill="${theme.muted}" font-size="10" text-anchor="end">0%</text>`,
    `</svg>`,
  ].join("\n");
}
