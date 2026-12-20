export type ScaleMode = "sequential" | "diverging" | "quantile" | "jenks";

export interface ColorStop {
  min: number;
  max: number;
  color: string;
}

export interface ColorScale {
  mode: ScaleMode;
  min: number;
  max: number;
  stops: ColorStop[];
  getColor(value: number | undefined | null): string;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (x: number) => Math.max(0, Math.min(255, Math.round(x)));
  return (
    "#" +
    ((1 << 24) + (clamp(r) << 16) + (clamp(g) << 8) + clamp(b)).toString(16).slice(1)
  );
}

/** Linearly interpolate between an array of hex colors for t in [0, 1]. */
export function interpolateRamp(colors: readonly string[], t: number): string {
  if (colors.length === 0) return "#888888";
  if (colors.length === 1) return colors[0]!;
  const u = Math.max(0, Math.min(1, t));
  const scaled = u * (colors.length - 1);
  const idx = Math.min(colors.length - 2, Math.floor(scaled));
  const frac = scaled - idx;
  const a = hexToRgb(colors[idx]!);
  const b = hexToRgb(colors[idx + 1]!);
  return rgbToHex(
    a[0] + (b[0] - a[0]) * frac,
    a[1] + (b[1] - a[1]) * frac,
    a[2] + (b[2] - a[2]) * frac
  );
}

/** Compute Fisher-Jenks natural break thresholds via dynamic programming. */
export function jenksBreaks(values: readonly number[], classes: number): number[] {
  const sorted = [...values].filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  const n = sorted.length;
  if (n === 0) return [];
  const k = Math.max(1, Math.min(classes, n));
  if (k === 1) return [sorted[0]!, sorted[n - 1]!];

  const lowerClassLimits: number[][] = Array.from({ length: n + 1 }, () =>
    new Array<number>(k + 1).fill(0)
  );
  const varianceCombinations: number[][] = Array.from({ length: n + 1 }, () =>
    new Array<number>(k + 1).fill(Infinity)
  );

  for (let i = 1; i <= k; i++) {
    lowerClassLimits[1]![i] = 1;
    varianceCombinations[1]![i] = 0;
  }

  for (let l = 2; l <= n; l++) {
    let sum = 0;
    let sumSq = 0;
    let w = 0;
    for (let m = 1; m <= l; m++) {
      const i3 = l - m + 1;
      const val = sorted[i3 - 1]!;
      w++;
      sum += val;
      sumSq += val * val;
      const variance = sumSq - (sum * sum) / w;
      const i4 = i3 - 1;
      if (i4 !== 0) {
        for (let j = 2; j <= k; j++) {
          const cand = variance + varianceCombinations[i4]![j - 1]!;
          if (varianceCombinations[l]![j]! >= cand) {
            lowerClassLimits[l]![j] = i3;
            varianceCombinations[l]![j] = cand;
          }
        }
      }
    }
    lowerClassLimits[l]![1] = 1;
    varianceCombinations[l]![1] = sumSq - (sum * sum) / w;
  }

  const breaks = new Array<number>(k + 1);
  breaks[k] = sorted[n - 1]!;
  breaks[0] = sorted[0]!;
  let idx = n;
  for (let j = k; j >= 2; j--) {
    const id = lowerClassLimits[idx]![j]! - 1;
    breaks[j - 1] = sorted[Math.max(0, id - 1)]!;
    idx = id;
  }
  return breaks;
}

/** Build a typed choropleth color scale from observed metric values and palette. */
export function buildColorScale(
  values: readonly number[],
  palette: readonly string[],
  mode: ScaleMode = "jenks",
  fallbackColor = "#1e293b"
): ColorScale {
  const clean = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (clean.length === 0) {
    return {
      mode,
      min: 0,
      max: 0,
      stops: [],
      getColor: () => fallbackColor,
    };
  }
  const min = clean[0]!;
  const max = clean[clean.length - 1]!;
  const span = max - min || 1;
  const k = Math.max(2, Math.min(palette.length, clean.length));

  if (mode === "sequential" || mode === "diverging") {
    const stops: ColorStop[] = [];
    for (let i = 0; i < palette.length; i++) {
      const a = min + (span * i) / palette.length;
      const b = min + (span * (i + 1)) / palette.length;
      stops.push({ min: a, max: b, color: palette[i]! });
    }
    return {
      mode,
      min,
      max,
      stops,
      getColor(val) {
        if (val === undefined || val === null || !Number.isFinite(val)) return fallbackColor;
        return interpolateRamp(palette, (val - min) / span);
      },
    };
  }

  let edges: number[];
  if (mode === "quantile") {
    edges = [min];
    for (let i = 1; i < k; i++) {
      const pos = (i / k) * (clean.length - 1);
      const lo = Math.floor(pos);
      const hi = Math.ceil(pos);
      const frac = pos - lo;
      edges.push(clean[lo]! + (clean[hi]! - clean[lo]!) * frac);
    }
    edges.push(max);
  } else {
    edges = jenksBreaks(clean, k);
  }

  const stops: ColorStop[] = [];
  for (let i = 0; i < edges.length - 1; i++) {
    const color = interpolateRamp(palette, edges.length <= 2 ? 0.5 : i / (edges.length - 2));
    stops.push({ min: edges[i]!, max: edges[i + 1]!, color });
  }

  return {
    mode,
    min,
    max,
    stops,
    getColor(val) {
      if (val === undefined || val === null || !Number.isFinite(val)) return fallbackColor;
      for (let i = 0; i < stops.length; i++) {
        if (val <= stops[i]!.max || i === stops.length - 1) return stops[i]!.color;
      }
      return fallbackColor;
    },
  };
}

export function hexToRgbUnit(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex);
  return [r / 255, g / 255, b / 255];
}
