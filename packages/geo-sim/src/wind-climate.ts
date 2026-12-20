/**
 * Moroccan Renewable Energy & Climate Seasonality Simulator:
 * - 12-month × 12-region solar irradiance curves (derived from MOROCCO_SOLAR_PROFILES)
 * - Atlantic/Mediterranean/Atlas wind energy resource estimator (Weibull-style power curve)
 * - Indicative heating/cooling degree-days (HDD / CDD) by climate zone
 */
import { MOROCCO_SOLAR_PROFILES } from "./solar.js";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

// Normalized seasonal GHI multipliers for Northern Hemisphere subtropics (sum = 1.0)
const SEASONAL_SHARES_NORTH = [0.048, 0.058, 0.082, 0.095, 0.112, 0.118, 0.121, 0.11, 0.089, 0.068, 0.053, 0.046] as const;
const SEASONAL_SHARES_SOUTH = [0.064, 0.069, 0.084, 0.092, 0.099, 0.098, 0.099, 0.095, 0.087, 0.079, 0.069, 0.065] as const;

export interface MonthlySolarPoint {
  readonly month: number;
  readonly label: string;
  readonly ghiKwhM2: number;
  readonly pvYieldKwh: number;
  readonly savingsMad: number;
}

export function computeMonthlySolarCurve(options: {
  readonly cityOrRegionCode: string;
  readonly systemKwp: number;
  readonly tariffMadPerKwh?: number;
}): {
  readonly regionCode: string;
  readonly city: string;
  readonly annualTotalKwh: number;
  readonly peakMonth: string;
  readonly lowMonth: string;
  readonly months: readonly MonthlySolarPoint[];
} {
  const q = options.cityOrRegionCode.trim().toLowerCase();
  const profile =
    MOROCCO_SOLAR_PROFILES.find((p) => p.regionCode === q || p.city.toLowerCase().includes(q)) ??
    MOROCCO_SOLAR_PROFILES[5]!;
  const isSouth = profile.lat < 29.5;
  const shares = isSouth ? SEASONAL_SHARES_SOUTH : SEASONAL_SHARES_NORTH;
  const kwp = Math.max(0.5, options.systemKwp);
  const tariff = Math.max(0.3, options.tariffMadPerKwh ?? 1.25);

  const months: MonthlySolarPoint[] = shares.map((share, idx) => {
    const ghi = profile.annualGhiKwhM2 * share;
    const yieldKwh = ghi * kwp * profile.performanceRatio * 1.07;
    return {
      month: idx + 1,
      label: MONTH_LABELS[idx]!,
      ghiKwhM2: Math.round(ghi * 10) / 10,
      pvYieldKwh: Math.round(yieldKwh),
      savingsMad: Math.round(yieldKwh * tariff),
    };
  });

  const sorted = [...months].sort((a, b) => b.pvYieldKwh - a.pvYieldKwh);
  return {
    regionCode: profile.regionCode,
    city: profile.city,
    annualTotalKwh: months.reduce((a, m) => a + m.pvYieldKwh, 0),
    peakMonth: sorted[0]!.label,
    lowMonth: sorted[sorted.length - 1]!.label,
    months,
  };
}

export interface WindSiteProfile {
  readonly id: string;
  readonly name: string;
  readonly regionCode: string;
  readonly meanWindMs100m: number;
  readonly airDensityKgM3: number;
  readonly terrainNote: string;
}

export const MOROCCO_WIND_SITES: readonly WindSiteProfile[] = [
  { id: "dakhla", name: "Dakhla Atlantic Peninsula", regionCode: "12", meanWindMs100m: 9.6, airDensityKgM3: 1.22, terrainNote: "Steady trade-wind corridor, world-class capacity factor." },
  { id: "tarfaya", name: "Tarfaya Coast", regionCode: "11", meanWindMs100m: 8.8, airDensityKgM3: 1.22, terrainNote: "Home to one of Africa's largest onshore wind farms." },
  { id: "laayoune", name: "Boujdour / Laâyoune", regionCode: "11", meanWindMs100m: 8.4, airDensityKgM3: 1.21, terrainNote: "Flat coastal plain with low turbulence intensity." },
  { id: "essaouira", name: "Essaouira / Cap Sim", regionCode: "07", meanWindMs100m: 8.1, airDensityKgM3: 1.22, terrainNote: "Strong summer Alizés Atlantic wind regime." },
  { id: "tanger", name: "Tanger / Koudia Al Baida", regionCode: "01", meanWindMs100m: 8.2, airDensityKgM3: 1.21, terrainNote: "Strait of Gibraltar funnel acceleration." },
  { id: "taza", name: "Taza Pass", regionCode: "03", meanWindMs100m: 7.4, airDensityKgM3: 1.13, terrainNote: "Corridor between Rif and Middle Atlas ridges." },
  { id: "midelt", name: "Midelt High Plateau", regionCode: "08", meanWindMs100m: 7.2, airDensityKgM3: 1.07, terrainNote: "High altitude hybrid wind + solar corridor." },
  { id: "safi", name: "Safi / Cap Beddouza", regionCode: "07", meanWindMs100m: 6.9, airDensityKgM3: 1.22, terrainNote: "Moderate Atlantic coastal breeze." },
  { id: "oujda", name: "Oriental Steppe", regionCode: "02", meanWindMs100m: 6.4, airDensityKgM3: 1.15, terrainNote: "Seasonal plateau winds." },
];

export interface WindEstimateResult {
  readonly siteName: string;
  readonly regionCode: string;
  readonly capacityMw: number;
  readonly estimatedCapacityFactorPct: number;
  readonly annualMwh: number;
  readonly homesPoweredApprox: number;
  readonly annualCo2AvoidedTons: number;
}

/**
 * Estimate annual onshore wind farm output using an indicative Rayleigh-adjusted capacity factor model.
 */
export function estimateWindFarmYield(siteIdOrRegion: string, capacityMw: number): WindEstimateResult {
  const q = siteIdOrRegion.trim().toLowerCase();
  const site =
    MOROCCO_WIND_SITES.find((s) => s.id === q || s.regionCode === q || s.name.toLowerCase().includes(q)) ??
    MOROCCO_WIND_SITES[0]!;
  const mw = Math.max(0.5, capacityMw);
  // Smooth logistic mapping of mean hub wind speed to net capacity factor (clamped 18%..56%)
  const rawCf = 0.08 + 0.56 / (1 + Math.exp(-(site.meanWindMs100m - 7.1) * 0.72));
  const densityAdjust = site.airDensityKgM3 / 1.225;
  const cf = Math.max(0.18, Math.min(0.56, rawCf * densityAdjust));
  const annualMwh = mw * 8760 * cf;
  return {
    siteName: site.name,
    regionCode: site.regionCode,
    capacityMw: mw,
    estimatedCapacityFactorPct: Math.round(cf * 1000) / 10,
    annualMwh: Math.round(annualMwh),
    homesPoweredApprox: Math.round(annualMwh / 3.2), // ~3,200 kWh/yr typical household
    annualCo2AvoidedTons: Math.round(annualMwh * 0.62), // indicative Moroccan grid emission factor
  };
}

export interface RegionalClimateBand {
  readonly regionCode: string;
  readonly zone: string;
  readonly avgJanTempC: number;
  readonly avgJulTempC: number;
  readonly annualRainfallMm: number;
  readonly hddAnnual: number;
  readonly cddAnnual: number;
}

export const MOROCCO_CLIMATE_BANDS: readonly RegionalClimateBand[] = [
  { regionCode: "01", zone: "Mediterranean / Rif", avgJanTempC: 12, avgJulTempC: 25, annualRainfallMm: 690, hddAnnual: 680, cddAnnual: 490 },
  { regionCode: "02", zone: "Semi-Arid Oriental", avgJanTempC: 10, avgJulTempC: 28, annualRainfallMm: 310, hddAnnual: 920, cddAnnual: 760 },
  { regionCode: "03", zone: "Continental Saïss / Middle Atlas", avgJanTempC: 9, avgJulTempC: 28, annualRainfallMm: 520, hddAnnual: 1120, cddAnnual: 820 },
  { regionCode: "04", zone: "Temperate Atlantic North", avgJanTempC: 12.5, avgJulTempC: 23.5, annualRainfallMm: 530, hddAnnual: 560, cddAnnual: 340 },
  { regionCode: "05", zone: "Tadla Plain / High Atlas Piedmont", avgJanTempC: 11, avgJulTempC: 30, annualRainfallMm: 410, hddAnnual: 810, cddAnnual: 1050 },
  { regionCode: "06", zone: "Oceanic Central Atlantic", avgJanTempC: 13, avgJulTempC: 23.5, annualRainfallMm: 420, hddAnnual: 490, cddAnnual: 360 },
  { regionCode: "07", zone: "Haouz Semi-Arid / Coastal", avgJanTempC: 12, avgJulTempC: 31, annualRainfallMm: 260, hddAnnual: 640, cddAnnual: 1280 },
  { regionCode: "08", zone: "Pre-Saharan Oasis / High Plateau", avgJanTempC: 8.5, avgJulTempC: 32, annualRainfallMm: 120, hddAnnual: 1240, cddAnnual: 1380 },
  { regionCode: "09", zone: "Souss Valley / Argan Coast", avgJanTempC: 14, avgJulTempC: 24.5, annualRainfallMm: 240, hddAnnual: 380, cddAnnual: 460 },
  { regionCode: "10", zone: "Gateway to Sahara", avgJanTempC: 15, avgJulTempC: 26, annualRainfallMm: 110, hddAnnual: 290, cddAnnual: 620 },
  { regionCode: "11", zone: "Saharan Atlantic", avgJanTempC: 17, avgJulTempC: 24, annualRainfallMm: 45, hddAnnual: 140, cddAnnual: 540 },
  { regionCode: "12", zone: "Hyper-Arid Oceanic Peninsula", avgJanTempC: 18, avgJulTempC: 23, annualRainfallMm: 30, hddAnnual: 90, cddAnnual: 410 },
];
