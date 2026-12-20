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

export interface WaterfallStep {
  readonly label: string;
  readonly value: number;
  readonly kind?: "total" | "delta";
}

export interface WaterfallChartOptions {
  readonly width?: number;
  readonly height?: number;
  readonly title?: string;
  readonly subtitle?: string;
  readonly suffix?: string;
  readonly theme?: ChartThemeName | ChartTheme;
  readonly standalone?: boolean;
}

/** Render a P&L / Cash-on-Delivery unit-economics waterfall chart SVG with running connectors. */
export function renderWaterfallChart(
  steps: readonly WaterfallStep[],
  options: WaterfallChartOptions = {}
): string {
  const theme = resolveTheme(options.theme);
  const width = options.width ?? 760;
  const height = options.height ?? 380;
  const headerTop = options.title ? (options.subtitle ? 74 : 56) : 28;
  const padL = 68;
  const padR = 24;
  const padB = 64;
  const innerW = Math.max(160, width - padL - padR);
  const innerH = Math.max(100, height - headerTop - padB);
  const suffix = options.suffix ?? " MAD";

  const computed: Array<{ label: string; start: number; end: number; value: number; kind: "total" | "delta" }> = [];
  let running = 0;
  for (const s of steps) {
    const kind = s.kind ?? "delta";
    if (kind === "total") {
      computed.push({ label: s.label, start: 0, end: s.value, value: s.value, kind });
      running = s.value;
    } else {
      const start = running;
      const end = running + s.value;
      computed.push({ label: s.label, start, end, value: s.value, kind });
      running = end;
    }
  }

  const allVals = [0, ...computed.flatMap((c) => [c.start, c.end])];
  const ticks = niceTicks(Math.min(...allVals), Math.max(...allVals) || 1, 5);
  const scaleY = createLinearScale([ticks[0]!, ticks[ticks.length - 1]!], [headerTop + innerH, headerTop]);

  const parts: string[] = [
    wrapSvgHeader(width, height, theme, options.title, options.subtitle, {
      standalone: options.standalone ?? true,
    }),
  ];

  for (const t of ticks) {
    const ty = scaleY(t);
    parts.push(`<line x1="${padL}" y1="${ty.toFixed(1)}" x2="${padL + innerW}" y2="${ty.toFixed(1)}" stroke="${t === 0 ? theme.axis : theme.grid}" stroke-width="${t === 0 ? 1.2 : 1}"/>`);
    parts.push(`<text x="${padL - 8}" y="${ty + 4}" fill="${theme.muted}" font-size="10.5" text-anchor="end">${escapeXml(formatCompact(t, suffix))}</text>`);
  }

  const band = innerW / Math.max(1, computed.length);
  const barW = Math.max(14, Math.min(64, band * 0.62));

  computed.forEach((c, i) => {
    const cx = padL + band * i + band / 2;
    const x = cx - barW / 2;
    const y1 = scaleY(c.start);
    const y2 = scaleY(c.end);
    const yTop = Math.min(y1, y2);
    const h = Math.max(2, Math.abs(y2 - y1));
    const fill =
      c.kind === "total"
        ? theme.accent
        : c.value >= 0
          ? theme.positive
          : theme.negative;

    parts.push(`<rect x="${x.toFixed(1)}" y="${yTop.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${fill}"><title>${escapeXml(c.label)}: ${escapeXml(formatCompact(c.value, suffix))}</title></rect>`);
    const labelStr = c.kind === "total" ? formatCompact(c.value) : `${c.value >= 0 ? "+" : ""}${formatCompact(c.value)}`;
    const ly = c.value >= 0 || c.kind === "total" ? yTop - 6 : yTop + h + 13;
    parts.push(`<text x="${cx.toFixed(1)}" y="${ly.toFixed(1)}" fill="${fill}" font-size="10.5" font-weight="700" text-anchor="middle">${escapeXml(labelStr)}</text>`);
    parts.push(`<text x="${cx.toFixed(1)}" y="${headerTop + innerH + 22}" fill="${theme.text}" font-size="11" font-weight="600" text-anchor="middle">${escapeXml(c.label.slice(0, 14))}</text>`);

    if (i < computed.length - 1) {
      const nextCx = padL + band * (i + 1) + band / 2;
      parts.push(`<line x1="${(x + barW).toFixed(1)}" y1="${y2.toFixed(1)}" x2="${(nextCx - barW / 2).toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${theme.axis}" stroke-dasharray="3 2" stroke-width="1"/>`);
    }
  });

  parts.push("</svg>");
  return parts.join("\n");
}
