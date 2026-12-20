/**
 * Moroccan Solar Irradiance & Rooftop PV Yield Estimator (indicative clear-sky regional model).
 */

export interface RegionalSolarProfile {
  readonly regionCode: string;
  readonly city: string;
  readonly lat: number;
  readonly annualGhiKwhM2: number; // Global Horizontal Irradiation benchmark
  readonly peakSunHoursAvg: number;
  readonly performanceRatio: number;
}

export const MOROCCO_SOLAR_PROFILES: readonly RegionalSolarProfile[] = [
  { regionCode: "01", city: "Tanger", lat: 35.76, annualGhiKwhM2: 1850, peakSunHoursAvg: 5.1, performanceRatio: 0.8 },
  { regionCode: "02", city: "Oujda", lat: 34.68, annualGhiKwhM2: 1980, peakSunHoursAvg: 5.4, performanceRatio: 0.79 },
  { regionCode: "03", city: "Fès", lat: 34.03, annualGhiKwhM2: 1960, peakSunHoursAvg: 5.35, performanceRatio: 0.79 },
  { regionCode: "04", city: "Rabat", lat: 34.02, annualGhiKwhM2: 1910, peakSunHoursAvg: 5.2, performanceRatio: 0.8 },
  { regionCode: "05", city: "Béni Mellal", lat: 32.34, annualGhiKwhM2: 2040, peakSunHoursAvg: 5.6, performanceRatio: 0.78 },
  { regionCode: "06", city: "Casablanca", lat: 33.57, annualGhiKwhM2: 1920, peakSunHoursAvg: 5.25, performanceRatio: 0.8 },
  { regionCode: "07", city: "Marrakech", lat: 31.63, annualGhiKwhM2: 2110, peakSunHoursAvg: 5.8, performanceRatio: 0.78 },
  { regionCode: "08", city: "Ouarzazate / Errachidia", lat: 30.92, annualGhiKwhM2: 2340, peakSunHoursAvg: 6.4, performanceRatio: 0.79 },
  { regionCode: "09", city: "Agadir", lat: 30.43, annualGhiKwhM2: 2150, peakSunHoursAvg: 5.9, performanceRatio: 0.8 },
  { regionCode: "10", city: "Guelmim", lat: 28.99, annualGhiKwhM2: 2210, peakSunHoursAvg: 6.05, performanceRatio: 0.79 },
  { regionCode: "11", city: "Laâyoune", lat: 27.15, annualGhiKwhM2: 2260, peakSunHoursAvg: 6.2, performanceRatio: 0.79 },
  { regionCode: "12", city: "Dakhla", lat: 23.72, annualGhiKwhM2: 2290, peakSunHoursAvg: 6.28, performanceRatio: 0.8 },
];

export interface SolarEstimateResult {
  readonly regionCode: string;
  readonly city: string;
  readonly systemKwp: number;
  readonly optimalTiltDeg: number;
  readonly annualYieldKwh: number;
  readonly monthlyYieldAvgKwh: number;
  readonly annualSavingsMad: number;
  readonly estimatedCapexMad: number;
  readonly paybackYears: number;
  readonly annualCo2OffsetKg: number;
}

export function estimateSolarPvYield(params: {
  readonly cityOrRegionCode: string;
  readonly systemKwp: number;
  readonly tariffMadPerKwh?: number;
  readonly capexMadPerKwp?: number;
  readonly panelTiltDeg?: number;
}): SolarEstimateResult {
  const q = params.cityOrRegionCode.trim().toLowerCase();
  const profile =
    MOROCCO_SOLAR_PROFILES.find(
      (p) => p.regionCode === q || p.city.toLowerCase().includes(q)
    ) ?? MOROCCO_SOLAR_PROFILES[5]!; // Casablanca default

  const kwp = Math.max(0.5, params.systemKwp);
  const optimalTilt = Math.round(profile.lat * 0.87);
  const tilt = params.panelTiltDeg ?? optimalTilt;
  const tiltPenalty = Math.max(0.75, 1 - Math.abs(tilt - optimalTilt) * 0.0045);

  const annualKwh = kwp * profile.annualGhiKwhM2 * profile.performanceRatio * tiltPenalty * 1.07;
  const tariff = Math.max(0.5, params.tariffMadPerKwh ?? 1.45);
  const capexPerKwp = Math.max(4_000, params.capexMadPerKwp ?? 11_500);
  const capex = kwp * capexPerKwp;
  const savings = annualKwh * tariff;
  const payback = savings > 0 ? capex / savings : 0;

  return {
    regionCode: profile.regionCode,
    city: profile.city,
    systemKwp: Number(kwp.toFixed(2)),
    optimalTiltDeg: optimalTilt,
    annualYieldKwh: Math.round(annualKwh),
    monthlyYieldAvgKwh: Math.round(annualKwh / 12),
    annualSavingsMad: Math.round(savings),
    estimatedCapexMad: Math.round(capex),
    paybackYears: Number(payback.toFixed(1)),
    annualCo2OffsetKg: Math.round(annualKwh * 0.62), // Morocco grid approx intensity
  };
}
