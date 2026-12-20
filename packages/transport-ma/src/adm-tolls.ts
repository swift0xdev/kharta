/**
 * ADM (Autoroutes du Maroc) Junction-to-Junction Segment Tariff Table & Rest Areas (Aires de Repos).
 * Class 1: Light passenger vehicle (< 2m height, 2 axles)
 * Class 2: Utility vans / light trucks (2 axles, > 2m height)
 * Class 3: Heavy trucks / coaches (3+ axles)
 * Note: Indicative reference MAD tariffs; verify live toll rates with ADM / Jawaz.
 */
import type { VehicleClass } from "./types.js";

export interface AdmTollSegment {
  readonly highway: "A1" | "A2" | "A3" | "A4" | "A5" | "A7";
  readonly fromJunction: string;
  readonly toJunction: string;
  readonly distanceKm: number;
  readonly class1Mad: number;
  readonly class2Mad: number;
  readonly class3Mad: number;
  readonly restAreaHint?: string;
}

export interface AdmRestArea {
  readonly name: string;
  readonly highway: AdmTollSegment["highway"];
  readonly nearCity: string;
  readonly hasEvCharger: boolean;
  readonly hasFuel: boolean;
  readonly hasMosque: boolean;
  readonly hasFoodCourt: boolean;
}

export const ADM_TOLL_SEGMENTS: readonly AdmTollSegment[] = [
  // A1: Rabat – Casablanca – El Jadida – Safi
  { highway: "A1", fromJunction: "Rabat-Hay Riad", toJunction: "Skhirat", distanceKm: 24, class1Mad: 8, class2Mad: 12, class3Mad: 16 },
  { highway: "A1", fromJunction: "Skhirat", toJunction: "Bouznika", distanceKm: 18, class1Mad: 6, class2Mad: 9, class3Mad: 12, restAreaHint: "Aire Bouznika" },
  { highway: "A1", fromJunction: "Bouznika", toJunction: "Mohammedia-Est", distanceKm: 20, class1Mad: 6, class2Mad: 9, class3Mad: 12 },
  { highway: "A1", fromJunction: "Mohammedia-Est", toJunction: "Casablanca-Aïn Sebaâ", distanceKm: 27, class1Mad: 7, class2Mad: 11, class3Mad: 14 },
  { highway: "A1", fromJunction: "Casablanca-Lissasfa", toJunction: "Had Soualem", distanceKm: 28, class1Mad: 10, class2Mad: 15, class3Mad: 19 },
  { highway: "A1", fromJunction: "Had Soualem", toJunction: "Azemmour", distanceKm: 52, class1Mad: 18, class2Mad: 27, class3Mad: 33, restAreaHint: "Aire Bir Jdid" },
  { highway: "A1", fromJunction: "Azemmour", toJunction: "El Jadida-Sud", distanceKm: 18, class1Mad: 8, class2Mad: 12, class3Mad: 14 },
  { highway: "A1", fromJunction: "El Jadida-Sud", toJunction: "Jorf Lasfar", distanceKm: 26, class1Mad: 9, class2Mad: 14, class3Mad: 17 },
  { highway: "A1", fromJunction: "Jorf Lasfar", toJunction: "Sidi Bennour", distanceKm: 54, class1Mad: 19, class2Mad: 28, class3Mad: 34 },
  { highway: "A1", fromJunction: "Sidi Bennour", toJunction: "Safi-Nord", distanceKm: 62, class1Mad: 20, class2Mad: 30, class3Mad: 37, restAreaHint: "Aire Oualidia" },

  // A2: Rabat – Meknès – Fès – Taza – Oujda
  { highway: "A2", fromJunction: "Rabat-Sala Al Jadida", toJunction: "Tiflet", distanceKm: 48, class1Mad: 17, class2Mad: 25, class3Mad: 31 },
  { highway: "A2", fromJunction: "Tiflet", toJunction: "Khémisset", distanceKm: 26, class1Mad: 10, class2Mad: 15, class3Mad: 18, restAreaHint: "Aire Khémisset" },
  { highway: "A2", fromJunction: "Khémisset", toJunction: "Meknès-Ouest", distanceKm: 64, class1Mad: 21, class2Mad: 32, class3Mad: 39 },
  { highway: "A2", fromJunction: "Meknès-Ouest", toJunction: "Meknès-Est", distanceKm: 14, class1Mad: 6, class2Mad: 9, class3Mad: 11 },
  { highway: "A2", fromJunction: "Meknès-Est", toJunction: "Fès-Ouest", distanceKm: 49, class1Mad: 17, class2Mad: 25, class3Mad: 31, restAreaHint: "Aire Ras El Ma" },
  { highway: "A2", fromJunction: "Fès-Ouest", toJunction: "Fès-Est", distanceKm: 17, class1Mad: 6, class2Mad: 9, class3Mad: 11 },
  { highway: "A2", fromJunction: "Fès-Est", toJunction: "Oued Amlil", distanceKm: 84, class1Mad: 29, class2Mad: 43, class3Mad: 53 },
  { highway: "A2", fromJunction: "Oued Amlil", toJunction: "Taza-Est", distanceKm: 34, class1Mad: 13, class2Mad: 19, class3Mad: 23, restAreaHint: "Aire Taza" },
  { highway: "A2", fromJunction: "Taza-Est", toJunction: "Guercif", distanceKm: 62, class1Mad: 22, class2Mad: 33, class3Mad: 40 },
  { highway: "A2", fromJunction: "Guercif", toJunction: "Taourirt", distanceKm: 52, class1Mad: 19, class2Mad: 29, class3Mad: 35, restAreaHint: "Aire Taourirt" },
  { highway: "A2", fromJunction: "Taourirt", toJunction: "Oujda-Ouest", distanceKm: 91, class1Mad: 33, class2Mad: 50, class3Mad: 59 },

  // A3: Casablanca – Marrakech – Agadir
  { highway: "A3", fromJunction: "Casablanca-Sidi Maârouf", toJunction: "Aéroport CMN", distanceKm: 18, class1Mad: 7, class2Mad: 10, class3Mad: 13 },
  { highway: "A3", fromJunction: "Aéroport CMN", toJunction: "Berrechid-Nord", distanceKm: 21, class1Mad: 6, class2Mad: 9, class3Mad: 11 },
  { highway: "A3", fromJunction: "Berrechid-Nord", toJunction: "Settat-Nord", distanceKm: 34, class1Mad: 12, class2Mad: 18, class3Mad: 22, restAreaHint: "Aire Settat" },
  { highway: "A3", fromJunction: "Settat-Nord", toJunction: "Skhour Rhamna", distanceKm: 82, class1Mad: 30, class2Mad: 45, class3Mad: 54 },
  { highway: "A3", fromJunction: "Skhour Rhamna", toJunction: "Benguérir", distanceKm: 26, class1Mad: 10, class2Mad: 15, class3Mad: 18, restAreaHint: "Aire Benguérir" },
  { highway: "A3", fromJunction: "Benguérir", toJunction: "Marrakech-Palmeraie", distanceKm: 57, class1Mad: 22, class2Mad: 32, class3Mad: 40 },
  { highway: "A3", fromJunction: "Marrakech-Ouest", toJunction: "Chichaoua", distanceKm: 68, class1Mad: 26, class2Mad: 39, class3Mad: 47 },
  { highway: "A3", fromJunction: "Chichaoua", toJunction: "Imintanoute", distanceKm: 41, class1Mad: 16, class2Mad: 24, class3Mad: 29, restAreaHint: "Aire Imintanoute" },
  { highway: "A3", fromJunction: "Imintanoute", toJunction: "Argana", distanceKm: 76, class1Mad: 31, class2Mad: 46, class3Mad: 56 },
  { highway: "A3", fromJunction: "Argana", toJunction: "Agadir-Ameskroud", distanceKm: 53, class1Mad: 21, class2Mad: 31, class3Mad: 38 },

  // A4: Berrechid – Khouribga – Béni Mellal
  { highway: "A4", fromJunction: "Berrechid", toJunction: "Ben Ahmed", distanceKm: 39, class1Mad: 14, class2Mad: 21, class3Mad: 25 },
  { highway: "A4", fromJunction: "Ben Ahmed", toJunction: "Khouribga", distanceKm: 38, class1Mad: 14, class2Mad: 21, class3Mad: 25, restAreaHint: "Aire Khouribga" },
  { highway: "A4", fromJunction: "Khouribga", toJunction: "Oued Zem", distanceKm: 32, class1Mad: 12, class2Mad: 18, class3Mad: 22 },
  { highway: "A4", fromJunction: "Oued Zem", toJunction: "Kasba Tadla", distanceKm: 41, class1Mad: 15, class2Mad: 22, class3Mad: 27 },
  { highway: "A4", fromJunction: "Kasba Tadla", toJunction: "Béni Mellal", distanceKm: 22, class1Mad: 9, class2Mad: 14, class3Mad: 16 },

  // A5: Tanger Med – Tanger – Assilah – Larache – Kénitra – Rabat
  { highway: "A5", fromJunction: "Tanger Med", toJunction: "Tanger-Est", distanceKm: 48, class1Mad: 25, class2Mad: 38, class3Mad: 46 },
  { highway: "A5", fromJunction: "Tanger-Ouest", toJunction: "Assilah", distanceKm: 37, class1Mad: 14, class2Mad: 21, class3Mad: 25, restAreaHint: "Aire Assilah" },
  { highway: "A5", fromJunction: "Assilah", toJunction: "Larache", distanceKm: 43, class1Mad: 16, class2Mad: 24, class3Mad: 29 },
  { highway: "A5", fromJunction: "Larache", toJunction: "Moulay Bousselham", distanceKm: 36, class1Mad: 14, class2Mad: 21, class3Mad: 25, restAreaHint: "Aire M. Bousselham" },
  { highway: "A5", fromJunction: "Moulay Bousselham", toJunction: "Kénitra-Nord", distanceKm: 91, class1Mad: 40, class2Mad: 60, class3Mad: 73 },
  { highway: "A5", fromJunction: "Kénitra-Nord", toJunction: "Rabat-Sala", distanceKm: 42, class1Mad: 16, class2Mad: 24, class3Mad: 30 },

  // A7: Tétouan – Fnideq
  { highway: "A7", fromJunction: "Tétouan", toJunction: "M'diq", distanceKm: 13, class1Mad: 5, class2Mad: 8, class3Mad: 10 },
  { highway: "A7", fromJunction: "M'diq", toJunction: "Fnideq", distanceKm: 15, class1Mad: 6, class2Mad: 9, class3Mad: 11 },
];

export const ADM_REST_AREAS: readonly AdmRestArea[] = [
  { name: "Aire Bouznika", highway: "A1", nearCity: "Bouznika", hasEvCharger: true, hasFuel: true, hasMosque: true, hasFoodCourt: true },
  { name: "Aire Bir Jdid", highway: "A1", nearCity: "El Jadida", hasEvCharger: true, hasFuel: true, hasMosque: true, hasFoodCourt: true },
  { name: "Aire Oualidia", highway: "A1", nearCity: "Safi", hasEvCharger: false, hasFuel: true, hasMosque: true, hasFoodCourt: true },
  { name: "Aire Khémisset", highway: "A2", nearCity: "Khémisset", hasEvCharger: true, hasFuel: true, hasMosque: true, hasFoodCourt: true },
  { name: "Aire Ras El Ma", highway: "A2", nearCity: "Fès", hasEvCharger: true, hasFuel: true, hasMosque: true, hasFoodCourt: true },
  { name: "Aire Taourirt", highway: "A2", nearCity: "Taourirt", hasEvCharger: false, hasFuel: true, hasMosque: true, hasFoodCourt: true },
  { name: "Aire Settat", highway: "A3", nearCity: "Settat", hasEvCharger: true, hasFuel: true, hasMosque: true, hasFoodCourt: true },
  { name: "Aire Benguérir", highway: "A3", nearCity: "Benguérir", hasEvCharger: true, hasFuel: true, hasMosque: true, hasFoodCourt: true },
  { name: "Aire Imintanoute", highway: "A3", nearCity: "Chichaoua", hasEvCharger: false, hasFuel: true, hasMosque: true, hasFoodCourt: true },
  { name: "Aire Khouribga", highway: "A4", nearCity: "Khouribga", hasEvCharger: false, hasFuel: true, hasMosque: true, hasFoodCourt: true },
  { name: "Aire Assilah", highway: "A5", nearCity: "Assilah", hasEvCharger: true, hasFuel: true, hasMosque: true, hasFoodCourt: true },
  { name: "Aire Moulay Bousselham", highway: "A5", nearCity: "Larache", hasEvCharger: true, hasFuel: true, hasMosque: true, hasFoodCourt: true },
];

export function sumHighwayTolls(
  highway: AdmTollSegment["highway"],
  vehicleClass: VehicleClass = 1
): {
  readonly highway: AdmTollSegment["highway"];
  readonly segments: number;
  readonly totalDistanceKm: number;
  readonly totalTollMad: number;
  readonly tollPer100KmMad: number;
} {
  const segs = ADM_TOLL_SEGMENTS.filter((s) => s.highway === highway);
  const dist = segs.reduce((a, s) => a + s.distanceKm, 0);
  const toll = segs.reduce(
    (a, s) => a + (vehicleClass === 1 ? s.class1Mad : vehicleClass === 2 ? s.class2Mad : s.class3Mad),
    0
  );
  return {
    highway,
    segments: segs.length,
    totalDistanceKm: dist,
    totalTollMad: toll,
    tollPer100KmMad: dist > 0 ? Math.round((toll / dist) * 1000) / 10 : 0,
  };
}

/**
 * Estimate annual Jawaz electronic toll-tag balance recommendation.
 */
export function estimateJawazMonthlyBudget(
  highway: AdmTollSegment["highway"],
  roundTripsPerMonth: number,
  vehicleClass: VehicleClass = 1
): {
  readonly singleWayMad: number;
  readonly roundTripMad: number;
  readonly monthlyMad: number;
  readonly suggestedTopUpMad: number;
} {
  const sum = sumHighwayTolls(highway, vehicleClass);
  const roundTrip = sum.totalTollMad * 2;
  const monthly = roundTrip * Math.max(0, roundTripsPerMonth);
  const suggested = Math.ceil((monthly * 1.1) / 50) * 50;
  return {
    singleWayMad: sum.totalTollMad,
    roundTripMad: roundTrip,
    monthlyMad: monthly,
    suggestedTopUpMad: suggested,
  };
}
