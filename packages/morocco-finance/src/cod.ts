import { centimesToMad, madToCentimes } from "./tva.js";

export interface CodUnitEconomicsInput {
  /** Number of raw leads/orders received. */
  rawOrders: number;
  /** Sale price collected at delivery (MAD). */
  salePriceMad: number;
  /** Landed product cost per delivered item (MAD). */
  cogsMad: number;
  /** Packaging / fulfillment cost per shipped parcel (MAD). */
  packagingMad: number;
  /** Ad cost per raw lead (MAD). */
  cplMad: number;
  /** Call-center confirmation rate (0..100%). */
  confirmationRatePct: number;
  /** Carrier delivery success rate on confirmed parcels (0..100%). */
  deliveryRatePct: number;
  /** Carrier shipping fee per delivered parcel (MAD). */
  deliveryFeeMad: number;
  /** Carrier return-to-origin fee per failed parcel (MAD). */
  returnFeeMad: number;
  /** Call-center cost per raw lead (MAD). */
  callCenterFeePerLeadMad?: number;
}

export interface CodUnitEconomicsResult {
  rawOrders: number;
  confirmedOrders: number;
  deliveredOrders: number;
  returnedOrders: number;
  revenueMad: number;
  adSpendMad: number;
  cogsTotalMad: number;
  packagingTotalMad: number;
  deliveryFeesTotalMad: number;
  returnFeesTotalMad: number;
  callCenterTotalMad: number;
  totalCostsMad: number;
  netProfitMad: number;
  profitPerRawOrderMad: number;
  profitPerDeliveredOrderMad: number;
  netMarginPct: number;
  roas: number;
  breakEvenDeliveryRatePct: number;
  breakEvenCplMad: number;
}

/**
 * Deterministic Moroccan Cash-on-Delivery (COD) unit-economics & break-even simulator.
 * Models confirmation drop-off, delivery success, return-to-origin fees, ad spend, and COGS.
 */
export function simulateCodEconomics(input: CodUnitEconomicsInput): CodUnitEconomicsResult {
  const raw = Math.max(0, Math.round(input.rawOrders));
  const confRate = Math.max(0, Math.min(100, input.confirmationRatePct)) / 100;
  const delivRate = Math.max(0, Math.min(100, input.deliveryRatePct)) / 100;

  const confirmed = raw * confRate;
  const delivered = confirmed * delivRate;
  const returned = confirmed - delivered;

  const revC = Math.round(delivered * madToCentimes(input.salePriceMad));
  const adC = Math.round(raw * madToCentimes(input.cplMad));
  const cogsC = Math.round(delivered * madToCentimes(input.cogsMad));
  const packC = Math.round(confirmed * madToCentimes(input.packagingMad));
  const delivFeeC = Math.round(delivered * madToCentimes(input.deliveryFeeMad));
  const retFeeC = Math.round(returned * madToCentimes(input.returnFeeMad));
  const callC = Math.round(raw * madToCentimes(input.callCenterFeePerLeadMad ?? 0));

  const totalCostC = adC + cogsC + packC + delivFeeC + retFeeC + callC;
  const profitC = revC - totalCostC;

  // Break-even delivery rate on confirmed orders: d * (P - COGS - Df + Rf) = Pack + Rf + (Ad+Call)/conf
  const marginPerDelivered = input.salePriceMad - input.cogsMad - input.deliveryFeeMad + input.returnFeeMad;
  const fixedPerConfirmed =
    confirmed > 0 ? input.packagingMad + input.returnFeeMad + (input.cplMad + (input.callCenterFeePerLeadMad ?? 0)) / Math.max(confRate, 1e-6) : 0;
  const breakEvenDeliveryRatePct =
    marginPerDelivered > 0 ? Math.min(100, Math.max(0, (fixedPerConfirmed / marginPerDelivered) * 100)) : 100;

  const breakEvenCplMad =
    raw > 0 ? Math.max(0, centimesToMad(revC - cogsC - packC - delivFeeC - retFeeC - callC) / raw) : 0;

  return {
    rawOrders: raw,
    confirmedOrders: Math.round(confirmed),
    deliveredOrders: Math.round(delivered),
    returnedOrders: Math.round(returned),
    revenueMad: centimesToMad(revC),
    adSpendMad: centimesToMad(adC),
    cogsTotalMad: centimesToMad(cogsC),
    packagingTotalMad: centimesToMad(packC),
    deliveryFeesTotalMad: centimesToMad(delivFeeC),
    returnFeesTotalMad: centimesToMad(retFeeC),
    callCenterTotalMad: centimesToMad(callC),
    totalCostsMad: centimesToMad(totalCostC),
    netProfitMad: centimesToMad(profitC),
    profitPerRawOrderMad: raw > 0 ? Number((centimesToMad(profitC) / raw).toFixed(2)) : 0,
    profitPerDeliveredOrderMad: delivered > 0 ? Number((centimesToMad(profitC) / delivered).toFixed(2)) : 0,
    netMarginPct: revC > 0 ? Number(((profitC / revC) * 100).toFixed(2)) : 0,
    roas: adC > 0 ? Number((revC / adC).toFixed(2)) : 0,
    breakEvenDeliveryRatePct: Number(breakEvenDeliveryRatePct.toFixed(2)),
    breakEvenCplMad: Number(breakEvenCplMad.toFixed(2)),
  };
}
