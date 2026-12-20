/**
 * Integer-centime decimal-safe money arithmetic (zero IEEE-754 float drift).
 * 1.00 MAD === 100 centimes.
 */
export type Centimes = number;

export function madToCentimes(amountMad: number): Centimes {
  if (!Number.isFinite(amountMad)) throw new Error("Amount must be finite.");
  return Math.round(amountMad * 100);
}

export function centimesToMad(centimes: Centimes): number {
  return Number((Math.round(centimes) / 100).toFixed(2));
}

export type TvaRate = 0 | 7 | 10 | 14 | 20;

export interface InvoiceLineInput {
  description: string;
  descriptionAr?: string;
  quantity: number;
  unitPriceHtMad: number;
  tvaRate: TvaRate;
  discountPct?: number;
}

export interface ComputedInvoiceLine {
  description: string;
  descriptionAr?: string;
  quantity: number;
  unitPriceHtCentimes: Centimes;
  discountCentimes: Centimes;
  netHtCentimes: Centimes;
  tvaRate: TvaRate;
  tvaCentimes: Centimes;
  ttcCentimes: Centimes;
}

export interface TvaBreakdownRow {
  rate: TvaRate;
  baseHtCentimes: Centimes;
  tvaCentimes: Centimes;
}

export interface ComputedInvoice {
  lines: ComputedInvoiceLine[];
  totalHtCentimes: Centimes;
  totalDiscountCentimes: Centimes;
  totalTvaCentimes: Centimes;
  totalTtcCentimes: Centimes;
  totalHtMad: number;
  totalTvaMad: number;
  totalTtcMad: number;
  tvaBreakdown: TvaBreakdownRow[];
}

/** Calculate exact centime-accurate Moroccan HT / TVA / TTC invoice totals. */
export function computeInvoiceTotals(inputs: readonly InvoiceLineInput[]): ComputedInvoice {
  const lines: ComputedInvoiceLine[] = [];
  const tvaMap = new Map<TvaRate, { base: number; tva: number }>();

  let totalHt = 0;
  let totalDiscount = 0;
  let totalTva = 0;

  for (const item of inputs) {
    const unitHt = madToCentimes(item.unitPriceHtMad);
    const grossHt = Math.round(unitHt * item.quantity);
    const discPct = Math.max(0, Math.min(100, item.discountPct ?? 0));
    const discount = Math.round((grossHt * discPct) / 100);
    const netHt = grossHt - discount;
    const tva = Math.round((netHt * item.tvaRate) / 100);
    const ttc = netHt + tva;

    lines.push({
      description: item.description,
      ...(item.descriptionAr ? { descriptionAr: item.descriptionAr } : {}),
      quantity: item.quantity,
      unitPriceHtCentimes: unitHt,
      discountCentimes: discount,
      netHtCentimes: netHt,
      tvaRate: item.tvaRate,
      tvaCentimes: tva,
      ttcCentimes: ttc,
    });

    totalHt += netHt;
    totalDiscount += discount;
    totalTva += tva;

    const bucket = tvaMap.get(item.tvaRate) ?? { base: 0, tva: 0 };
    bucket.base += netHt;
    bucket.tva += tva;
    tvaMap.set(item.tvaRate, bucket);
  }

  const totalTtc = totalHt + totalTva;
  const tvaBreakdown: TvaBreakdownRow[] = [...tvaMap.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([rate, b]) => ({ rate, baseHtCentimes: b.base, tvaCentimes: b.tva }));

  return {
    lines,
    totalHtCentimes: totalHt,
    totalDiscountCentimes: totalDiscount,
    totalTvaCentimes: totalTva,
    totalTtcCentimes: totalTtc,
    totalHtMad: centimesToMad(totalHt),
    totalTvaMad: centimesToMad(totalTva),
    totalTtcMad: centimesToMad(totalTtc),
    tvaBreakdown,
  };
}

export function htToTtc(htMad: number, rate: TvaRate): { ht: number; tva: number; ttc: number } {
  const htC = madToCentimes(htMad);
  const tvaC = Math.round((htC * rate) / 100);
  return {
    ht: centimesToMad(htC),
    tva: centimesToMad(tvaC),
    ttc: centimesToMad(htC + tvaC),
  };
}

export function ttcToHt(ttcMad: number, rate: TvaRate): { ht: number; tva: number; ttc: number } {
  const ttcC = madToCentimes(ttcMad);
  const htC = Math.round((ttcC * 100) / (100 + rate));
  const tvaC = ttcC - htC;
  return {
    ht: centimesToMad(htC),
    tva: centimesToMad(tvaC),
    ttc: centimesToMad(ttcC),
  };
}
