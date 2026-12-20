/**
 * Moroccan import landed-cost estimator (CIF + Customs Duty + 0.25% Parafiscal Tax + Import TVA + Broker Fee).
 * Reference calculator only — confirm exact 10-digit SH duty and exemptions on ADII BADR (`douane.gov.ma`).
 */

export interface LandedCostInput {
  /** FOB goods cost in foreign currency or MAD. */
  readonly goodsValueMad: number;
  /** Freight cost to Morocco port/airport (MAD). */
  readonly freightMad: number;
  /** Cargo insurance cost (MAD). */
  readonly insuranceMad?: number;
  /** Statutory customs import duty rate (e.g. 2.5, 10, 17.5, 25, 30, 40; or 0 under EUR.1 FTA). */
  readonly dutyRatePct: number;
  /** Import TVA rate (typically 20% standard; 14%, 10%, 7%, or 0% if exempt). */
  readonly tvaRatePct?: number;
  /** Taxe Parafiscale à l'Importation (TPI, commonly 0.25% unless exempt). */
  readonly tpiRatePct?: number;
  /** Licensed broker (transitaire), PortNet & terminal handling estimate (MAD). */
  readonly clearingFeesMad?: number;
  /** Number of units imported (to compute unit landed cost). */
  readonly units?: number;
}

export interface LandedCostBreakdown {
  readonly cifValueMad: number;
  readonly customsDutyMad: number;
  readonly parafiscalTpiMad: number;
  readonly tvaBaseMad: number;
  readonly importTvaMad: number;
  readonly clearingFeesMad: number;
  readonly totalTaxesMad: number;
  readonly totalLandedCostMad: number;
  readonly effectiveTaxPct: number;
  readonly units: number;
  readonly unitLandedCostMad: number;
  readonly note: string;
}

export function estimateMoroccoLandedCost(input: LandedCostInput): LandedCostBreakdown {
  const goods = Math.max(0, Number.isFinite(input.goodsValueMad) ? input.goodsValueMad : 0);
  const freight = Math.max(0, Number.isFinite(input.freightMad) ? input.freightMad : 0);
  const insurance = Math.max(0, Number.isFinite(input.insuranceMad ?? 0) ? (input.insuranceMad ?? 0) : 0);
  const dutyPct = Math.max(0, Number.isFinite(input.dutyRatePct) ? input.dutyRatePct : 0);
  const tvaPct = Math.max(0, Number.isFinite(input.tvaRatePct ?? 20) ? (input.tvaRatePct ?? 20) : 20);
  const tpiPct = Math.max(0, Number.isFinite(input.tpiRatePct ?? 0.25) ? (input.tpiRatePct ?? 0.25) : 0.25);
  const clearing = Math.max(0, Number.isFinite(input.clearingFeesMad ?? 0) ? (input.clearingFeesMad ?? 0) : 0);
  const units = Math.max(1, Math.floor(Number.isFinite(input.units ?? 1) ? (input.units ?? 1) : 1));

  const cif = goods + freight + insurance;
  const duty = cif * (dutyPct / 100);
  const tpi = cif * (tpiPct / 100);
  const tvaBase = cif + duty + tpi;
  const tva = tvaBase * (tvaPct / 100);
  const totalTaxes = duty + tpi + tva;
  const totalLanded = cif + totalTaxes + clearing;

  const r = (n: number) => Number(n.toFixed(2));
  return {
    cifValueMad: r(cif),
    customsDutyMad: r(duty),
    parafiscalTpiMad: r(tpi),
    tvaBaseMad: r(tvaBase),
    importTvaMad: r(tva),
    clearingFeesMad: r(clearing),
    totalTaxesMad: r(totalTaxes),
    totalLandedCostMad: r(totalLanded),
    effectiveTaxPct: cif > 0 ? r((totalTaxes / cif) * 100) : 0,
    units,
    unitLandedCostMad: r(totalLanded / units),
    note: "Reference estimate. Verify exact 10-digit SH tariff, EUR.1/FTA exemptions, and ANRT/ONSSA fees on ADII BADR (douane.gov.ma).",
  };
}

/**
 * Simple Moroccan small-parcel postal/courier exemption helper noting 2022 Finance Law change:
 * commercial online imports via parcel post are taxable regardless of low value thresholds.
 */
export function evaluateExpressParcelDutyNote(goodsValueMad: number): {
  readonly goodsValueMad: number;
  readonly taxable: boolean;
  readonly guidance: string;
} {
  const val = Math.max(0, goodsValueMad);
  return {
    goodsValueMad: Number(val.toFixed(2)),
    taxable: val > 0,
    guidance:
      val <= 1250
        ? "Note: Under Morocco's 2022 Customs reform, e-commerce B2C parcels generally attract customs duty + 20% TVA from the first dirham unless exempt by specific personal-gift rules."
        : "Value exceeds 1,250 DH: formal customs clearance (DUM) via courier/broker typically applies (duty + 0.25% TPI + 20% TVA).",
  };
}
