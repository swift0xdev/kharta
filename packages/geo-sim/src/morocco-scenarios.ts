/**
 * Applied Moroccan Spatial Decision Scenarios:
 * 1. E-Commerce K=1..6 Fulfillment Network ROI Sweep
 * 2. EV Fast-Charging Corridor Spacing Planner (A1–A5 & N1)
 * 3. River-Basin Water Stress Reference Profiles
 * 4. Off-Grid Solar + Battery Microgrid Sizer for Rural Atlas / Sahara Communes
 */
import { optimizeWarehouseHubs } from "./p-median.js";
import { estimateSolarPvYield } from "./solar.js";

export interface FulfillmentSweepRow {
  readonly k: number;
  readonly hubs: readonly string[];
  readonly weightedAvgDistanceKm: number;
  readonly estShippingCostPerOrderMad: number;
  readonly annualShippingCostMad: number;
  readonly annualFacilityFixedCostMad: number;
  readonly totalNetworkCostMad: number;
}

/**
 * Evaluate K = 1..6 warehouse hubs balancing parcel linehaul distance vs warehouse rent/staff overhead.
 */
export function runEcommerceNetworkSweep(options: {
  readonly monthlyOrders: number;
  readonly annualRentPerHubMad?: number;
  readonly baseDropCostMad?: number;
  readonly linehaulMadPer100Km?: number;
}): {
  readonly bestK: number;
  readonly rows: readonly FulfillmentSweepRow[];
} {
  const annualOrders = Math.max(100, options.monthlyOrders * 12);
  const rent = Math.max(0, options.annualRentPerHubMad ?? 480_000);
  const baseDrop = Math.max(10, options.baseDropCostMad ?? 24);
  const per100 = Math.max(1, options.linehaulMadPer100Km ?? 4.8);

  const rows: FulfillmentSweepRow[] = [];
  for (let k = 1; k <= 6; k++) {
    const opt = optimizeWarehouseHubs(k);
    const shipPerOrder = baseDrop + (opt.weightedAvgDistanceKm / 100) * per100;
    const annualShip = annualOrders * shipPerOrder;
    const annualFixed = k * rent;
    rows.push({
      k,
      hubs: opt.selectedHubs.map((h) => h.id),
      weightedAvgDistanceKm: Math.round(opt.weightedAvgDistanceKm * 10) / 10,
      estShippingCostPerOrderMad: Math.round(shipPerOrder * 100) / 100,
      annualShippingCostMad: Math.round(annualShip),
      annualFacilityFixedCostMad: Math.round(annualFixed),
      totalNetworkCostMad: Math.round(annualShip + annualFixed),
    });
  }
  const best = [...rows].sort((a, b) => a.totalNetworkCostMad - b.totalNetworkCostMad)[0]!;
  return { bestK: best.k, rows };
}

export interface RiverBasinProfile {
  readonly id: string;
  readonly name: string;
  readonly regionCodes: readonly string[];
  readonly climate: "humid_rif" | "mediterranean" | "atlantic" | "semi_arid" | "arid_oasis" | "saharan";
  readonly majorDams: readonly string[];
  readonly stressIndex: number; // 0 (low) .. 100 (extreme)
  readonly priorityAction: string;
}

export const MOROCCO_RIVER_BASINS: readonly RiverBasinProfile[] = [
  { id: "loukkos", name: "Loukkos & Tangérois", regionCodes: ["01"], climate: "humid_rif", majorDams: ["Oued El Makhazine", "Dar Khrofa"], stressIndex: 38, priorityAction: "Inter-basin surplus transfer & leakage control." },
  { id: "moulouya", name: "Moulouya (Oriental)", regionCodes: ["02", "03"], climate: "mediterranean", majorDams: ["Mohamed V", "Hassan II"], stressIndex: 76, priorityAction: "Nador desalination + drip irrigation modernization." },
  { id: "sebou", name: "Sebou", regionCodes: ["03", "04"], climate: "atlantic", majorDams: ["Al Wahda", "Idriss I"], stressIndex: 49, priorityAction: "Autoroute de l'eau transfer to Bouregreg & Casa." },
  { id: "bouregreg", name: "Bouregreg–Chaouia", regionCodes: ["04", "06"], climate: "atlantic", majorDams: ["Sidi Mohammed Ben Abdellah"], stressIndex: 72, priorityAction: "Casablanca mega-desalination plant commissioning." },
  { id: "oum-er-rbia", name: "Oum Er-Rbia", regionCodes: ["05", "06", "07"], climate: "semi_arid", majorDams: ["Al Massira", "Bin El Ouidane"], stressIndex: 88, priorityAction: "Critical groundwater restoration & crop switching." },
  { id: "tensift", name: "Tensift (Haouz)", regionCodes: ["07"], climate: "semi_arid", majorDams: ["Lalla Takerkoust", "Wirgane"], stressIndex: 84, priorityAction: "Treated wastewater reuse for urban green belts." },
  { id: "souss-massa", name: "Souss-Massa", regionCodes: ["09"], climate: "semi_arid", majorDams: ["Youssef Ben Tachfine", "Abdelmoumen"], stressIndex: 86, priorityAction: "Agadir-Chtouka seawater desalination expansion." },
  { id: "draa-ziz", name: "Drâa-Oued Noun & Ziz-Guir", regionCodes: ["08", "10"], climate: "arid_oasis", majorDams: ["Mansour Eddahbi", "Hassan Addakhil"], stressIndex: 82, priorityAction: "Solar pumping caps & oasis khettara rehabilitation." },
  { id: "sakia-dahab", name: "Sakia El Hamra & Oued Ed-Dahab", regionCodes: ["11", "12"], climate: "saharan", majorDams: ["Sakia El Hamra check dams"], stressIndex: 91, priorityAction: "Wind-powered Dakhla & Laâyoune desalination." },
];

/**
 * Plan EV fast-charger spacing along a Moroccan highway corridor (target max gap <= rangeMarginKm).
 */
export function planEvChargingCorridor(options: {
  readonly corridorLengthKm: number;
  readonly vehicleRangeKm?: number; // default 320 km realistic highway
  readonly safetyBufferPct?: number; // default 35%
  readonly stationsPowerKw?: number; // default 150 kW DC fast
}): {
  readonly effectiveGapKm: number;
  readonly stationCount: number;
  readonly positionsKm: readonly number[];
  readonly estCapexMad: number;
} {
  const len = Math.max(20, options.corridorLengthKm);
  const range = Math.max(120, options.vehicleRangeKm ?? 320);
  const buffer = Math.max(0.15, Math.min(0.6, (options.safetyBufferPct ?? 35) / 100));
  const power = Math.max(50, options.stationsPowerKw ?? 150);
  const maxGap = Math.max(40, range * (1 - buffer));
  const segments = Math.ceil(len / maxGap);
  const step = len / segments;
  const positions: number[] = [];
  for (let i = 1; i < segments; i++) {
    positions.push(Math.round(i * step));
  }
  const perSiteMad = power >= 150 ? 950_000 : 520_000;
  return {
    effectiveGapKm: Math.round(step),
    stationCount: positions.length,
    positionsKm: positions,
    estCapexMad: positions.length * perSiteMad,
  };
}

/**
 * Size an off-grid Solar PV + LiFePO4 Battery microgrid for a Moroccan rural site or clinic.
 */
export function sizeOffGridMicrogrid(options: {
  readonly cityOrRegionCode: string;
  readonly dailyLoadKwh: number;
  readonly autonomyDays?: number; // default 2 days
  readonly batteryDodPct?: number; // default 80%
}): {
  readonly recommendedPvKwp: number;
  readonly batteryBankKwh: number;
  readonly inverterKw: number;
  readonly estAnnualYieldKwh: number;
  readonly estCapexMad: number;
} {
  const load = Math.max(1, options.dailyLoadKwh);
  const autonomy = Math.max(1, Math.min(5, options.autonomyDays ?? 2));
  const dod = Math.max(0.5, Math.min(0.95, (options.batteryDodPct ?? 80) / 100));

  const probe = estimateSolarPvYield({ cityOrRegionCode: options.cityOrRegionCode, systemKwp: 1 });
  const dailyPerKwp = probe.annualYieldKwh / 365;
  const pvKwp = Math.ceil(((load * 1.25) / Math.max(1, dailyPerKwp)) * 10) / 10;
  const batteryKwh = Math.ceil(((load * autonomy) / dod) * 10) / 10;
  const inverterKw = Math.max(2, Math.ceil((load / 4) * 1.3));
  const estCapex = Math.round(pvKwp * 8_500 + batteryKwh * 4_200 + inverterKw * 2_800);

  return {
    recommendedPvKwp: pvKwp,
    batteryBankKwh: batteryKwh,
    inverterKw,
    estAnnualYieldKwh: Math.round(pvKwp * probe.annualYieldKwh),
    estCapexMad: estCapex,
  };
}
