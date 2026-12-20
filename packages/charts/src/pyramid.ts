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

export interface PyramidRow {
  readonly label: string;
  readonly left: number;
  readonly right: number;
}

export interface PyramidChartOptions {
  readonly width?: number;
  readonly height?: number;
  readonly title?: string;
  readonly subtitle?: string;
  readonly leftLabel?: string;
  readonly rightLabel?: string;
  readonly leftColor?: string;
  readonly rightColor?: string;
  readonly suffix?: string;
  readonly theme?: ChartThemeName | ChartTheme;
  readonly standalone?: boolean;
}

/** Render a bilateral population / comparison pyramid SVG (e.g. Male vs Female or 2014 vs 2024). */
export function renderPyramidChart(
  rows: readonly PyramidRow[],
  options: PyramidChartOptions = {}
): string {
  const theme = resolveTheme(options.theme);
  const width = options.width ?? 760;
  const height = options.height ?? Math.max(280, 130 + rows.length * 32);
  const headerTop = options.title ? (options.subtitle ? 84 : 64) : 34;
  const padB = 42;
  const padSide = 36;
  const centerGap = 94;
  const halfW = Math.max(100, (width - padSide * 2 - centerGap) / 2);
  const leftEdge = padSide + halfW;
  const rightEdge = leftEdge + centerGap;
  const centerX = leftEdge + centerGap / 2;
  const innerH = Math.max(80, height - headerTop - padB);
  const leftColor = options.leftColor ?? theme.palette[2] ?? "#3b82f6";
  const rightColor = options.rightColor ?? theme.palette[3] ?? "#f97316";
  const suffix = options.suffix ?? "";

  const maxVal = Math.max(1, ...rows.flatMap((r) => [Math.abs(r.left), Math.abs(r.right)]));
  const ticks = niceTicks(0, maxVal, 4);
  const domainMax = ticks[ticks.length - 1]!;
  const scaleLeft = createLinearScale([0, domainMax], [leftEdge, padSide]);
  const scaleRight = createLinearScale([0, domainMax], [rightEdge, rightEdge + halfW]);

  const parts: string[] = [
    wrapSvgHeader(width, height, theme, options.title, options.subtitle, {
      standalone: options.standalone ?? true,
    }),
    `<text x="${leftEdge - halfW / 2}" y="${headerTop - 12}" fill="${leftColor}" font-size="12" font-weight="700" text-anchor="middle">${escapeXml(options.leftLabel ?? "Left")}</text>`,
    `<text x="${rightEdge + halfW / 2}" y="${headerTop - 12}" fill="${rightColor}" font-size="12" font-weight="700" text-anchor="middle">${escapeXml(options.rightLabel ?? "Right")}</text>`,
  ];

  for (const t of ticks) {
    const lx = scaleLeft(t);
    const rx = scaleRight(t);
    parts.push(`<line x1="${lx.toFixed(1)}" y1="${headerTop}" x2="${lx.toFixed(1)}" y2="${headerTop + innerH}" stroke="${t === 0 ? theme.axis : theme.grid}"/>`);
    parts.push(`<line x1="${rx.toFixed(1)}" y1="${headerTop}" x2="${rx.toFixed(1)}" y2="${headerTop + innerH}" stroke="${t === 0 ? theme.axis : theme.grid}"/>`);
    if (t > 0) {
      parts.push(`<text x="${lx.toFixed(1)}" y="${headerTop + innerH + 18}" fill="${theme.muted}" font-size="10.5" text-anchor="middle">${escapeXml(formatCompact(t, suffix))}</text>`);
      parts.push(`<text x="${rx.toFixed(1)}" y="${headerTop + innerH + 18}" fill="${theme.muted}" font-size="10.5" text-anchor="middle">${escapeXml(formatCompact(t, suffix))}</text>`);
    }
  }

  const band = innerH / Math.max(1, rows.length);
  const barH = Math.max(10, Math.min(24, band * 0.68));
  rows.forEach((row, i) => {
    const cy = headerTop + band * i + band / 2;
    const y = cy - barH / 2;
    const lv = Math.abs(row.left);
    const rv = Math.abs(row.right);
    const lx = scaleLeft(lv);
    const lw = Math.max(1, leftEdge - lx);
    const rx = scaleRight(rv);
    const rw = Math.max(1, rx - rightEdge);

    parts.push(`<rect x="${lx.toFixed(1)}" y="${y.toFixed(1)}" width="${lw.toFixed(1)}" height="${barH.toFixed(1)}" rx="2.5" fill="${leftColor}"><title>${escapeXml(row.label)} · ${escapeXml(options.leftLabel ?? "Left")}: ${escapeXml(formatCompact(lv, suffix))}</title></rect>`);
    parts.push(`<rect x="${rightEdge.toFixed(1)}" y="${y.toFixed(1)}" width="${rw.toFixed(1)}" height="${barH.toFixed(1)}" rx="2.5" fill="${rightColor}"><title>${escapeXml(row.label)} · ${escapeXml(options.rightLabel ?? "Right")}: ${escapeXml(formatCompact(rv, suffix))}</title></rect>`);
    parts.push(`<text x="${centerX.toFixed(1)}" y="${cy + 4}" fill="${theme.text}" font-size="11" font-weight="600" text-anchor="middle">${escapeXml(row.label.slice(0, 14))}</text>`);
  });

  parts.push("</svg>");
  return parts.join("\n");
}
