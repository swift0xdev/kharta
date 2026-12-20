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

export interface BarDatum {
  readonly label: string;
  readonly value: number;
  readonly color?: string;
  readonly note?: string;
}

export interface BarChartOptions {
  readonly width?: number;
  readonly height?: number;
  readonly title?: string;
  readonly subtitle?: string;
  readonly orientation?: "horizontal" | "vertical";
  readonly theme?: ChartThemeName | ChartTheme;
  readonly suffix?: string;
  readonly showValues?: boolean;
  readonly referenceLine?: { readonly value: number; readonly label?: string; readonly color?: string };
  readonly standalone?: boolean;
  readonly sort?: "none" | "desc" | "asc";
  readonly maxLabelChars?: number;
}

export interface MultiSeriesBarDatum {
  readonly label: string;
  readonly values: readonly number[];
}

export interface MultiSeriesBarOptions {
  readonly width?: number;
  readonly height?: number;
  readonly title?: string;
  readonly subtitle?: string;
  readonly seriesNames: readonly string[];
  readonly colors?: readonly string[];
  readonly mode?: "grouped" | "stacked";
  readonly theme?: ChartThemeName | ChartTheme;
  readonly suffix?: string;
  readonly standalone?: boolean;
}

function truncateLabel(s: string, max: number): string {
  return s.length <= max ? s : s.slice(0, Math.max(1, max - 1)) + "…";
}

/** Render a single-series horizontal or vertical bar chart SVG. */
export function renderBarChart(data: readonly BarDatum[], options: BarChartOptions = {}): string {
  const theme = resolveTheme(options.theme);
  const orientation = options.orientation ?? "horizontal";
  const width = options.width ?? 760;
  const rows = [...data];
  if (options.sort === "desc") rows.sort((a, b) => b.value - a.value);
  else if (options.sort === "asc") rows.sort((a, b) => a.value - b.value);

  const height =
    options.height ??
    (orientation === "horizontal" ? Math.max(240, 110 + rows.length * 34) : 380);
  const headerTop = options.title ? (options.subtitle ? 76 : 56) : 28;
  const suffix = options.suffix ?? "";
  const showValues = options.showValues ?? true;
  const maxLabelChars = options.maxLabelChars ?? 24;

  const parts: string[] = [
    wrapSvgHeader(width, height, theme, options.title, options.subtitle, {
      standalone: options.standalone ?? true,
    }),
  ];

  if (rows.length === 0) {
    parts.push(
      `<text x="${width / 2}" y="${height / 2}" fill="${theme.muted}" text-anchor="middle" font-size="13">No data</text></svg>`
    );
    return parts.join("\n");
  }

  const values = rows.map((d) => d.value);
  if (options.referenceLine) values.push(options.referenceLine.value);
  const minRaw = Math.min(0, ...values);
  const maxRaw = Math.max(0, ...values);
  const ticks = niceTicks(minRaw, maxRaw || 1, 5);
  const dMin = ticks[0]!;
  const dMax = ticks[ticks.length - 1]!;

  if (orientation === "horizontal") {
    const padL = Math.min(200, Math.max(100, Math.max(...rows.map((r) => Math.min(r.label.length, maxLabelChars))) * 6.8 + 20));
    const padR = 72;
    const padB = 38;
    const innerW = Math.max(120, width - padL - padR);
    const innerH = Math.max(80, height - headerTop - padB);
    const scaleX = createLinearScale([dMin, dMax], [padL, padL + innerW]);
    const zeroX = scaleX(0);
    const band = innerH / rows.length;
    const barH = Math.max(8, Math.min(24, band * 0.68));

    // Gridlines + tick labels
    for (const t of ticks) {
      const tx = scaleX(t);
      parts.push(`<line x1="${tx.toFixed(1)}" y1="${headerTop}" x2="${tx.toFixed(1)}" y2="${headerTop + innerH}" stroke="${t === 0 ? theme.axis : theme.grid}" stroke-width="${t === 0 ? 1.2 : 1}"/>`);
      parts.push(`<text x="${tx.toFixed(1)}" y="${headerTop + innerH + 18}" fill="${theme.muted}" font-size="11" text-anchor="middle">${escapeXml(formatCompact(t, suffix))}</text>`);
    }

    rows.forEach((d, idx) => {
      const cy = headerTop + band * idx + band / 2;
      const y = cy - barH / 2;
      const xEnd = scaleX(d.value);
      const xStart = Math.min(zeroX, xEnd);
      const bw = Math.max(1.5, Math.abs(xEnd - zeroX));
      const fill = d.color ?? (d.value < 0 ? theme.negative : theme.palette[idx % theme.palette.length]!);
      parts.push(
        `<text x="${padL - 10}" y="${cy + 4}" fill="${theme.text}" font-size="12" text-anchor="end">${escapeXml(truncateLabel(d.label, maxLabelChars))}</text>`
      );
      parts.push(
        `<rect x="${xStart.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${barH.toFixed(1)}" rx="3" fill="${fill}"><title>${escapeXml(d.label)}: ${escapeXml(formatCompact(d.value, suffix))}</title></rect>`
      );
      if (showValues) {
        const vx = d.value >= 0 ? xEnd + 6 : xEnd - 6;
        const anchor = d.value >= 0 ? "start" : "end";
        parts.push(
          `<text x="${vx.toFixed(1)}" y="${cy + 4}" fill="${theme.muted}" font-size="11" font-weight="600" text-anchor="${anchor}">${escapeXml(formatCompact(d.value, suffix))}</text>`
        );
      }
    });

    if (options.referenceLine) {
      const rx = scaleX(options.referenceLine.value);
      const rc = options.referenceLine.color ?? theme.accent;
      parts.push(`<line x1="${rx.toFixed(1)}" y1="${headerTop - 4}" x2="${rx.toFixed(1)}" y2="${headerTop + innerH}" stroke="${rc}" stroke-width="1.5" stroke-dasharray="4 3"/>`);
      if (options.referenceLine.label) {
        parts.push(`<text x="${rx.toFixed(1)}" y="${headerTop - 8}" fill="${rc}" font-size="10" font-weight="700" text-anchor="middle">${escapeXml(options.referenceLine.label)}</text>`);
      }
    }
  } else {
    const padL = 62;
    const padR = 24;
    const padB = 56;
    const innerW = Math.max(160, width - padL - padR);
    const innerH = Math.max(100, height - headerTop - padB);
    const scaleY = createLinearScale([dMin, dMax], [headerTop + innerH, headerTop]);
    const zeroY = scaleY(0);
    const band = innerW / rows.length;
    const barW = Math.max(8, Math.min(48, band * 0.66));

    for (const t of ticks) {
      const ty = scaleY(t);
      parts.push(`<line x1="${padL}" y1="${ty.toFixed(1)}" x2="${padL + innerW}" y2="${ty.toFixed(1)}" stroke="${t === 0 ? theme.axis : theme.grid}" stroke-width="${t === 0 ? 1.2 : 1}"/>`);
      parts.push(`<text x="${padL - 8}" y="${ty + 4}" fill="${theme.muted}" font-size="11" text-anchor="end">${escapeXml(formatCompact(t, suffix))}</text>`);
    }

    rows.forEach((d, idx) => {
      const cx = padL + band * idx + band / 2;
      const x = cx - barW / 2;
      const yEnd = scaleY(d.value);
      const yStart = Math.min(zeroY, yEnd);
      const bh = Math.max(1.5, Math.abs(yEnd - zeroY));
      const fill = d.color ?? (d.value < 0 ? theme.negative : theme.palette[idx % theme.palette.length]!);
      parts.push(
        `<rect x="${x.toFixed(1)}" y="${yStart.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${fill}"><title>${escapeXml(d.label)}: ${escapeXml(formatCompact(d.value, suffix))}</title></rect>`
      );
      if (showValues) {
        const vy = d.value >= 0 ? yEnd - 6 : yEnd + 13;
        parts.push(`<text x="${cx.toFixed(1)}" y="${vy.toFixed(1)}" fill="${theme.muted}" font-size="10.5" font-weight="600" text-anchor="middle">${escapeXml(formatCompact(d.value, suffix))}</text>`);
      }
      parts.push(
        `<text x="${cx.toFixed(1)}" y="${headerTop + innerH + 18}" fill="${theme.text}" font-size="11" text-anchor="middle">${escapeXml(truncateLabel(d.label, 12))}</text>`
      );
    });

    if (options.referenceLine) {
      const ry = scaleY(options.referenceLine.value);
      const rc = options.referenceLine.color ?? theme.accent;
      parts.push(`<line x1="${padL}" y1="${ry.toFixed(1)}" x2="${padL + innerW}" y2="${ry.toFixed(1)}" stroke="${rc}" stroke-width="1.5" stroke-dasharray="4 3"/>`);
      if (options.referenceLine.label) {
        parts.push(`<text x="${padL + innerW - 4}" y="${ry - 5}" fill="${rc}" font-size="10" font-weight="700" text-anchor="end">${escapeXml(options.referenceLine.label)}</text>`);
      }
    }
  }

  parts.push("</svg>");
  return parts.join("\n");
}

/** Render a grouped or stacked multi-series vertical bar chart SVG. */
export function renderMultiSeriesBarChart(
  data: readonly MultiSeriesBarDatum[],
  options: MultiSeriesBarOptions
): string {
  const theme = resolveTheme(options.theme);
  const mode = options.mode ?? "grouped";
  const width = options.width ?? 780;
  const height = options.height ?? 380;
  const headerTop = options.title ? (options.subtitle ? 84 : 64) : 34;
  const padL = 62;
  const padR = 24;
  const padB = 58;
  const innerW = Math.max(160, width - padL - padR);
  const innerH = Math.max(100, height - headerTop - padB);
  const suffix = options.suffix ?? "";
  const seriesCount = options.seriesNames.length;
  const colors = options.colors ?? theme.palette;

  const parts: string[] = [
    wrapSvgHeader(width, height, theme, options.title, options.subtitle, {
      standalone: options.standalone ?? true,
    }),
  ];

  // Inline legend top-right
  let lx = width - padR;
  for (let s = seriesCount - 1; s >= 0; s--) {
    const name = options.seriesNames[s]!;
    const estW = name.length * 6.5 + 24;
    lx -= estW;
    parts.push(`<rect x="${lx.toFixed(1)}" y="${headerTop - 22}" width="10" height="10" rx="2" fill="${colors[s % colors.length]}"/>`);
    parts.push(`<text x="${(lx + 14).toFixed(1)}" y="${headerTop - 13}" fill="${theme.muted}" font-size="11">${escapeXml(name)}</text>`);
  }

  if (data.length === 0 || seriesCount === 0) {
    parts.push("</svg>");
    return parts.join("\n");
  }

  let maxVal = 0;
  let minVal = 0;
  for (const row of data) {
    if (mode === "stacked") {
      let pos = 0;
      let neg = 0;
      for (const v of row.values) {
        if (v >= 0) pos += v;
        else neg += v;
      }
      if (pos > maxVal) maxVal = pos;
      if (neg < minVal) minVal = neg;
    } else {
      for (const v of row.values) {
        if (v > maxVal) maxVal = v;
        if (v < minVal) minVal = v;
      }
    }
  }
  const ticks = niceTicks(minVal, maxVal || 1, 5);
  const scaleY = createLinearScale([ticks[0]!, ticks[ticks.length - 1]!], [headerTop + innerH, headerTop]);
  const zeroY = scaleY(0);

  for (const t of ticks) {
    const ty = scaleY(t);
    parts.push(`<line x1="${padL}" y1="${ty.toFixed(1)}" x2="${padL + innerW}" y2="${ty.toFixed(1)}" stroke="${t === 0 ? theme.axis : theme.grid}" stroke-width="${t === 0 ? 1.2 : 1}"/>`);
    parts.push(`<text x="${padL - 8}" y="${ty + 4}" fill="${theme.muted}" font-size="11" text-anchor="end">${escapeXml(formatCompact(t, suffix))}</text>`);
  }

  const band = innerW / data.length;
  data.forEach((row, i) => {
    const cx = padL + band * i + band / 2;
    if (mode === "grouped") {
      const groupW = Math.min(band * 0.78, seriesCount * 28);
      const barW = Math.max(4, groupW / seriesCount - 2);
      const startX = cx - groupW / 2;
      for (let s = 0; s < seriesCount; s++) {
        const v = row.values[s] ?? 0;
        const yEnd = scaleY(v);
        const yTop = Math.min(zeroY, yEnd);
        const h = Math.max(1, Math.abs(yEnd - zeroY));
        const x = startX + s * (groupW / seriesCount);
        parts.push(`<rect x="${x.toFixed(1)}" y="${yTop.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${colors[s % colors.length]}"><title>${escapeXml(row.label)} · ${escapeXml(options.seriesNames[s]!)}: ${escapeXml(formatCompact(v, suffix))}</title></rect>`);
      }
    } else {
      const barW = Math.max(10, Math.min(48, band * 0.62));
      let posAcc = 0;
      let negAcc = 0;
      for (let s = 0; s < seriesCount; s++) {
        const v = row.values[s] ?? 0;
        const base = v >= 0 ? posAcc : negAcc;
        const next = base + v;
        if (v >= 0) posAcc = next;
        else negAcc = next;
        const yA = scaleY(base);
        const yB = scaleY(next);
        const yTop = Math.min(yA, yB);
        const h = Math.max(0.5, Math.abs(yB - yA));
        parts.push(`<rect x="${(cx - barW / 2).toFixed(1)}" y="${yTop.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" fill="${colors[s % colors.length]}"><title>${escapeXml(row.label)} · ${escapeXml(options.seriesNames[s]!)}: ${escapeXml(formatCompact(v, suffix))}</title></rect>`);
      }
    }
    parts.push(`<text x="${cx.toFixed(1)}" y="${headerTop + innerH + 18}" fill="${theme.text}" font-size="11" text-anchor="middle">${escapeXml(truncateLabel(row.label, 12))}</text>`);
  });

  parts.push("</svg>");
  return parts.join("\n");
}
