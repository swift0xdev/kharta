/**
 * Spatial autocorrelation, hotspot detection, and inequality statistics
 * designed for Morocco's regional / provincial / communal adjacency graphs.
 */

export interface MoranResult {
  moranI: number;
  expectedI: number;
  zScore: number;
  interpretation: "clustered" | "dispersed" | "random";
}

export interface GiStarResult {
  code: string;
  zScore: number;
  classification: "hotspot-99" | "hotspot-95" | "coldspot-99" | "coldspot-95" | "not-significant";
}

export function mean(values: readonly number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function variance(values: readonly number[], sample = false): number {
  const n = values.length;
  if (n === 0 || (sample && n < 2)) return 0;
  const mu = mean(values);
  let sum = 0;
  for (const v of values) sum += (v - mu) ** 2;
  return sum / (sample ? n - 1 : n);
}

export function stdDev(values: readonly number[], sample = false): number {
  return Math.sqrt(variance(values, sample));
}

/**
 * Compute Global Moran's I spatial autocorrelation over an adjacency map.
 * Positive I near +1 means similar regions cluster together; negative means checkerboard.
 */
export function moransI(
  valuesByCode: Record<string, number>,
  adjacency: Record<string, readonly string[]>
): MoranResult {
  const codes = Object.keys(valuesByCode).filter((c) => Number.isFinite(valuesByCode[c]));
  const n = codes.length;
  if (n < 3) {
    return { moranI: 0, expectedI: 0, zScore: 0, interpretation: "random" };
  }

  const vals = codes.map((c) => valuesByCode[c]!);
  const mu = mean(vals);
  const codeSet = new Set(codes);

  let s0 = 0;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    const ci = codes[i]!;
    const xi = valuesByCode[ci]! - mu;
    den += xi * xi;
    const nbrs = (adjacency[ci] ?? []).filter((nb) => codeSet.has(nb) && nb !== ci);
    for (const nb of nbrs) {
      const xj = valuesByCode[nb]! - mu;
      s0 += 1;
      num += xi * xj;
    }
  }

  if (s0 === 0 || den === 0) {
    return { moranI: 0, expectedI: -1 / (n - 1), zScore: 0, interpretation: "random" };
  }

  const I = (n / s0) * (num / den);
  const expectedI = -1 / (n - 1);

  // Analytical normality variance approximation
  let s1 = 0;
  let s2 = 0;
  for (const ci of codes) {
    const deg = (adjacency[ci] ?? []).filter((nb) => codeSet.has(nb) && nb !== ci).length;
    s1 += deg * 2;
    s2 += (deg * 2) ** 2;
  }
  const s0Sq = s0 * s0;
  const term1 = n * (n * n - 3 * n + 3) * s1 - n * s2 + 3 * s0Sq;
  const varI = Math.max(
    1e-9,
    term1 / ((n - 1) * (n - 2) * (n - 3) * s0Sq || 1) - expectedI * expectedI
  );
  const zScore = (I - expectedI) / Math.sqrt(varI);

  let interpretation: MoranResult["interpretation"] = "random";
  if (zScore > 1.96) interpretation = "clustered";
  else if (zScore < -1.96) interpretation = "dispersed";

  return {
    moranI: Number(I.toFixed(4)),
    expectedI: Number(expectedI.toFixed(4)),
    zScore: Number(zScore.toFixed(3)),
    interpretation,
  };
}

/**
 * Compute Geary's C local-contrast spatial autocorrelation (0 = clustered, 1 = random, 2 = dispersed).
 */
export function gearysC(
  valuesByCode: Record<string, number>,
  adjacency: Record<string, readonly string[]>
): number {
  const codes = Object.keys(valuesByCode).filter((c) => Number.isFinite(valuesByCode[c]));
  const n = codes.length;
  if (n < 3) return 1;
  const codeSet = new Set(codes);
  const mu = mean(codes.map((c) => valuesByCode[c]!));
  let s0 = 0;
  let num = 0;
  let den = 0;
  for (const ci of codes) {
    const xi = valuesByCode[ci]!;
    den += (xi - mu) ** 2;
    for (const nb of adjacency[ci] ?? []) {
      if (!codeSet.has(nb) || nb === ci) continue;
      s0 += 1;
      num += (xi - valuesByCode[nb]!) ** 2;
    }
  }
  if (s0 === 0 || den === 0) return 1;
  return Number((((n - 1) * num) / (2 * s0 * den)).toFixed(4));
}

/**
 * Compute local Getis-Ord Gi* hotspot Z-scores across adjacent Moroccan units.
 */
export function getisOrdGiStar(
  valuesByCode: Record<string, number>,
  adjacency: Record<string, readonly string[]>
): GiStarResult[] {
  const codes = Object.keys(valuesByCode).filter((c) => Number.isFinite(valuesByCode[c]));
  const n = codes.length;
  if (n < 3) return [];
  const codeSet = new Set(codes);
  const vals = codes.map((c) => valuesByCode[c]!);
  const xBar = mean(vals);
  const s = stdDev(vals);
  if (s === 0) {
    return codes.map((code) => ({ code, zScore: 0, classification: "not-significant" }));
  }

  return codes
    .map((code) => {
      const nbrs = [...new Set([code, ...(adjacency[code] ?? []).filter((nb) => codeSet.has(nb))])];
      const wSum = nbrs.length;
      const wxSum = nbrs.reduce((acc, k) => acc + valuesByCode[k]!, 0);
      const denom = s * Math.sqrt(Math.max(1e-9, (n * wSum - wSum * wSum) / (n - 1)));
      const z = (wxSum - xBar * wSum) / denom;
      let classification: GiStarResult["classification"] = "not-significant";
      if (z >= 2.576) classification = "hotspot-99";
      else if (z >= 1.96) classification = "hotspot-95";
      else if (z <= -2.576) classification = "coldspot-99";
      else if (z <= -1.96) classification = "coldspot-95";
      return { code, zScore: Number(z.toFixed(3)), classification };
    })
    .sort((a, b) => b.zScore - a.zScore);
}

/** Compute Gini inequality coefficient [0 = equal, 1 = maximal concentration]. */
export function giniCoefficient(values: readonly number[]): number {
  const clean = values.filter((v) => Number.isFinite(v) && v >= 0).sort((a, b) => a - b);
  const n = clean.length;
  if (n === 0) return 0;
  const total = clean.reduce((a, b) => a + b, 0);
  if (total === 0) return 0;
  let weightedSum = 0;
  for (let i = 0; i < n; i++) {
    weightedSum += (2 * (i + 1) - n - 1) * clean[i]!;
  }
  return Number((weightedSum / (n * total)).toFixed(4));
}

/** Herfindahl-Hirschman concentration index [0..10000]. */
export function hhiIndex(values: readonly number[]): number {
  const clean = values.filter((v) => Number.isFinite(v) && v >= 0);
  const total = clean.reduce((a, b) => a + b, 0);
  if (total === 0) return 0;
  let sum = 0;
  for (const v of clean) {
    const sharePct = (v / total) * 100;
    sum += sharePct * sharePct;
  }
  return Number(sum.toFixed(2));
}

/** Pearson linear correlation coefficient [-1..1]. */
export function pearsonCorrelation(x: readonly number[], y: readonly number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 2) return 0;
  const mx = mean(x.slice(0, n));
  const my = mean(y.slice(0, n));
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < n; i++) {
    const a = x[i]! - mx;
    const b = y[i]! - my;
    num += a * b;
    dx += a * a;
    dy += b * b;
  }
  const den = Math.sqrt(dx * dy);
  return den === 0 ? 0 : Number((num / den).toFixed(4));
}

function rankArray(vals: readonly number[]): number[] {
  const indexed = vals.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const ranks = new Array<number>(vals.length);
  let i = 0;
  while (i < indexed.length) {
    let j = i;
    while (j + 1 < indexed.length && indexed[j + 1]!.v === indexed[i]!.v) j++;
    const avgRank = (i + j) * 0.5 + 1;
    for (let k = i; k <= j; k++) ranks[indexed[k]!.i] = avgRank;
    i = j + 1;
  }
  return ranks;
}

/** Spearman rank correlation coefficient [-1..1]. */
export function spearmanCorrelation(x: readonly number[], y: readonly number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 2) return 0;
  return pearsonCorrelation(rankArray(x.slice(0, n)), rankArray(y.slice(0, n)));
}

/** Regional Location Quotient (LQ): >1 indicates specialization relative to national share. */
export function locationQuotient(
  localSector: number,
  localTotal: number,
  nationalSector: number,
  nationalTotal: number
): number {
  if (localTotal <= 0 || nationalSector <= 0 || nationalTotal <= 0) return 0;
  return Number(((localSector / localTotal) / (nationalSector / nationalTotal)).toFixed(4));
}
