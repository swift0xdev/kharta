/**
 * Moroccan shipping zones (Zones 1–4), reference ADM highway corridors,
 * and customizable carrier rate cards (no proprietary/secret vendor contracts claimed).
 */

import { MOROCCO_CITY_PROFILES, type CityDetailProfile } from "@kharta/ma-directory";
import { addMoroccanBusinessDays } from "@kharta/calendar-ma";

export type ShippingZone = 1 | 2 | 3 | 4;

export interface CarrierRateCard {
  readonly id: string;
  readonly name: string;
  readonly serviceTier: "express" | "standard" | "economy" | "postal";
  readonly baseFeeMad: Readonly<Record<ShippingZone, number>>;
  readonly includedKg: number;
  readonly extraKgMad: number;
  readonly codFeePercent: number;
  readonly codMinFeeMad: number;
  readonly fragileSurchargeMad: number;
  readonly returnFeeMad: number;
  readonly slaBusinessDays: Readonly<Record<ShippingZone, readonly [number, number]>>;
  readonly supportsSaturday: boolean;
  readonly maxWeightKg: number;
  readonly notes: string;
}

export const DEFAULT_MOROCCO_RATE_CARDS: readonly CarrierRateCard[] = [
  {
    id: "urban-express",
    name: "Urban Same/Next-Day Express (Reference)",
    serviceTier: "express",
    baseFeeMad: { 1: 20, 2: 32, 3: 42, 4: 58 },
    includedKg: 2,
    extraKgMad: 5,
    codFeePercent: 0,
    codMinFeeMad: 0,
    fragileSurchargeMad: 12,
    returnFeeMad: 10,
    slaBusinessDays: { 1: [1, 1], 2: [1, 2], 3: [2, 3], 4: [3, 4] },
    supportsSaturday: true,
    maxWeightKg: 30,
    notes: "Benchmark template representing private Moroccan e-commerce COD couriers.",
  },
  {
    id: "national-cod",
    name: "National COD Hub-and-Spoke (Reference)",
    serviceTier: "standard",
    baseFeeMad: { 1: 25, 2: 35, 3: 45, 4: 55 },
    includedKg: 3,
    extraKgMad: 4.5,
    codFeePercent: 1.0,
    codMinFeeMad: 5,
    fragileSurchargeMad: 10,
    returnFeeMad: 15,
    slaBusinessDays: { 1: [1, 2], 2: [1, 2], 3: [2, 4], 4: [3, 5] },
    supportsSaturday: true,
    maxWeightKg: 50,
    notes: "Balanced cost/coverage benchmark template with optional COD fee percentage.",
  },
  {
    id: "postal-amana-ref",
    name: "National Postal Parcel Benchmark",
    serviceTier: "postal",
    baseFeeMad: { 1: 28, 2: 34, 3: 40, 4: 48 },
    includedKg: 2,
    extraKgMad: 6,
    codFeePercent: 1.5,
    codMinFeeMad: 8,
    fragileSurchargeMad: 15,
    returnFeeMad: 18,
    slaBusinessDays: { 1: [1, 2], 2: [2, 3], 3: [2, 4], 4: [3, 6] },
    supportsSaturday: false,
    maxWeightKg: 30,
    notes: "Wide rural commune reach benchmark modeled after national postal tiers.",
  },
  {
    id: "heavy-freight",
    name: "Economy Intercity Cargo (Reference)",
    serviceTier: "economy",
    baseFeeMad: { 1: 35, 2: 45, 3: 55, 4: 75 },
    includedKg: 10,
    extraKgMad: 3,
    codFeePercent: 1.2,
    codMinFeeMad: 10,
    fragileSurchargeMad: 20,
    returnFeeMad: 25,
    slaBusinessDays: { 1: [1, 2], 2: [2, 3], 3: [3, 5], 4: [4, 7] },
    supportsSaturday: false,
    maxWeightKg: 250,
    notes: "Bulk cartons and heavy equipment intercity road-freight template.",
  },
];

const CORE_HUBS = new Set(["casablanca", "rabat", "salé", "sale", "témara", "temara", "mohammedia", "kénitra", "kenitra", "tanger", "marrakech", "fès", "fes", "meknès", "meknes", "agadir"]);

export function findCityProfileLoose(name: string): CityDetailProfile | null {
  const q = name.trim().toLowerCase();
  if (!q) return null;
  const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const nq = norm(q);
  return (
    MOROCCO_CITY_PROFILES.find(
      (c) => norm(c.name) === nq || c.ar === name.trim() || c.postcodeMain === q
    ) ??
    MOROCCO_CITY_PROFILES.find((c) => norm(c.name).includes(nq) || nq.includes(norm(c.name))) ??
    null
  );
}

export function haversineDistanceKm(lon1: number, lat1: number, lon2: number, lat2: number): number {
  const toRad = Math.PI / 180;
  const dLat = (lat2 - lat1) * toRad;
  const dLon = (lon2 - lon1) * toRad;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * Math.sin(dLon / 2) ** 2;
  return 6371.0088 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
}

/**
 * Determine Moroccan parcel shipping zone (1=intra-city/metro, 2=core intercity,
 * 3=secondary regional, 4=remote/mountain/southern provinces).
 */
export function resolveShippingZone(origin: string, destination: string): {
  readonly zone: ShippingZone;
  readonly distanceKm: number | null;
  readonly originCity: CityDetailProfile | null;
  readonly destinationCity: CityDetailProfile | null;
  readonly rationale: string;
} {
  const o = findCityProfileLoose(origin);
  const d = findCityProfileLoose(destination);
  if (!o || !d) {
    return {
      zone: 3,
      distanceKm: null,
      originCity: o,
      destinationCity: d,
      rationale: "Defaulted to Zone 3 (one or both cities not matched in primary hub index).",
    };
  }
  const dist = Number(haversineDistanceKm(o.lon, o.lat, d.lon, d.lat).toFixed(1));
  if (o.communeCode === d.communeCode || dist <= 35) {
    return { zone: 1, distanceKm: dist, originCity: o, destinationCity: d, rationale: "Intra-city or metro corridor (<= 35 km)." };
  }
  if (d.regionCode === "10" || d.regionCode === "11" || d.regionCode === "12" || dist >= 650) {
    return { zone: 4, distanceKm: dist, originCity: o, destinationCity: d, rationale: "Long-haul / southern provinces corridor (>= 650 km or regions 10–12)." };
  }
  const dNorm = d.name.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  if (CORE_HUBS.has(dNorm) && dist < 420) {
    return { zone: 2, distanceKm: dist, originCity: o, destinationCity: d, rationale: "Direct primary hub corridor (< 420 km)." };
  }
  return { zone: 3, distanceKm: dist, originCity: o, destinationCity: d, rationale: "Regional secondary city route." };
}

export interface ShippingQuoteInput {
  readonly origin: string;
  readonly destination: string;
  readonly weightKg: number;
  readonly lengthCm?: number;
  readonly widthCm?: number;
  readonly heightCm?: number;
  readonly codAmountMad?: number;
  readonly fragile?: boolean;
  readonly shipDateIso?: string;
}

export interface ShippingQuote {
  readonly carrierId: string;
  readonly carrierName: string;
  readonly serviceTier: CarrierRateCard["serviceTier"];
  readonly zone: ShippingZone;
  readonly distanceKm: number | null;
  readonly actualWeightKg: number;
  readonly volumetricWeightKg: number;
  readonly billableWeightKg: number;
  readonly baseFeeMad: number;
  readonly extraWeightFeeMad: number;
  readonly codFeeMad: number;
  readonly fragileFeeMad: number;
  readonly totalMad: number;
  readonly estimatedReturnFeeMad: number;
  readonly slaRangeDays: readonly [number, number];
  readonly etaEarliestIso: string | null;
  readonly etaLatestIso: string | null;
  readonly feasible: boolean;
  readonly reason?: string;
}

export function computeVolumetricWeightKg(lengthCm = 0, widthCm = 0, heightCm = 0, divisor = 5000): number {
  if (lengthCm <= 0 || widthCm <= 0 || heightCm <= 0 || divisor <= 0) return 0;
  return Number(((lengthCm * widthCm * heightCm) / divisor).toFixed(2));
}

export function quoteCarrierShipment(input: ShippingQuoteInput, card: CarrierRateCard): ShippingQuote {
  const zoneRes = resolveShippingZone(input.origin, input.destination);
  const actualWeight = Math.max(0.1, Number.isFinite(input.weightKg) ? input.weightKg : 0.1);
  const volWeight = computeVolumetricWeightKg(input.lengthCm, input.widthCm, input.heightCm);
  const billable = Number(Math.max(actualWeight, volWeight).toFixed(2));
  const feasible = billable <= card.maxWeightKg;

  const base = card.baseFeeMad[zoneRes.zone];
  const extraKg = Math.max(0, Math.ceil(billable - card.includedKg));
  const extraFee = Number((extraKg * card.extraKgMad).toFixed(2));
  const codAmt = Math.max(0, input.codAmountMad ?? 0);
  const codFee = codAmt > 0 && card.codFeePercent > 0
    ? Number(Math.max(card.codMinFeeMad, (codAmt * card.codFeePercent) / 100).toFixed(2))
    : 0;
  const fragileFee = input.fragile ? card.fragileSurchargeMad : 0;
  const total = Number((base + extraFee + codFee + fragileFee).toFixed(2));
  const slaRange = card.slaBusinessDays[zoneRes.zone];

  let etaEarliestIso: string | null = null;
  let etaLatestIso: string | null = null;
  if (input.shipDateIso && /^\d{4}-\d{2}-\d{2}$/.test(input.shipDateIso)) {
    etaEarliestIso = addMoroccanBusinessDays(input.shipDateIso, slaRange[0], { includeSaturday: card.supportsSaturday });
    etaLatestIso = addMoroccanBusinessDays(input.shipDateIso, slaRange[1], { includeSaturday: card.supportsSaturday });
  }

  return {
    carrierId: card.id,
    carrierName: card.name,
    serviceTier: card.serviceTier,
    zone: zoneRes.zone,
    distanceKm: zoneRes.distanceKm,
    actualWeightKg: Number(actualWeight.toFixed(2)),
    volumetricWeightKg: volWeight,
    billableWeightKg: billable,
    baseFeeMad: base,
    extraWeightFeeMad: extraFee,
    codFeeMad: codFee,
    fragileFeeMad: fragileFee,
    totalMad: total,
    estimatedReturnFeeMad: card.returnFeeMad,
    slaRangeDays: slaRange,
    etaEarliestIso,
    etaLatestIso,
    feasible,
    ...(feasible ? {} : { reason: `Billable weight ${billable} kg exceeds carrier limit ${card.maxWeightKg} kg.` }),
  };
}

export function compareCarrierQuotes(
  input: ShippingQuoteInput,
  cards: readonly CarrierRateCard[] = DEFAULT_MOROCCO_RATE_CARDS
): ShippingQuote[] {
  return cards
    .map((c) => quoteCarrierShipment(input, c))
    .sort((a, b) => {
      if (a.feasible !== b.feasible) return a.feasible ? -1 : 1;
      return a.totalMad - b.totalMad;
    });
}
