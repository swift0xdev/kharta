/**
 * Moroccan urban transit systems (tramways, busways, commuter rail) and
 * Petit Taxi color guide by city — practical everyday lookup reference.
 */

export interface UrbanTransitEntry {
  readonly id: string;
  readonly city: string;
  readonly system: string;
  readonly operator: string;
  readonly lines: string;
  readonly website: string | null;
}

export interface PetitTaxiColorEntry {
  readonly city: string;
  readonly color: string;
  readonly colorAr: string;
  readonly regionCode: string;
}

export const MOROCCO_URBAN_TRANSIT: readonly UrbanTransitEntry[] = [
  { id: "casa-tram", city: "Casablanca", system: "Casatramway (T1, T2, T3, T4)", operator: "Casa Transport / RATP Dev", lines: "4 tramway lines across Casablanca", website: "https://www.casatramway.ma" },
  { id: "casa-busway", city: "Casablanca", system: "Casabusway (BW1, BW2)", operator: "Casa Transport", lines: "2 high-frequency BRT corridors", website: "https://www.casatramway.ma" },
  { id: "rabat-tram", city: "Rabat / Salé", system: "Tramway Rabat-Salé (L1, L2)", operator: "STARS / Transdev", lines: "2 cross-river tram lines linking Rabat & Salé", website: "https://www.tram-way.ma" },
  { id: "tnr-casa-rabat", city: "Casablanca / Rabat / Kénitra", system: "TNR (Train Navette Rapide)", operator: "ONCF", lines: "High-frequency commuter rail incl. CMN Airport", website: "https://www.oncf-voyages.ma" },
  { id: "al-boraq", city: "Tanger / Kénitra / Rabat / Casablanca", system: "Al Boraq (LGV)", operator: "ONCF", lines: "High-speed rail (~2h10 Tanger ↔ Casablanca)", website: "https://www.oncf-voyages.ma" },
  { id: "agadir-bhns", city: "Agadir", system: "Amalway (BHNS)", operator: "Grand Agadir Mobilité", lines: "High-level bus rapid transit corridor", website: null },
  { id: "ctm", city: "National", system: "CTM Intercity Coach", operator: "CTM", lines: "Scheduled intercity coaches & parcel messagerie", website: "https://www.ctm.ma" },
  { id: "supratours", city: "National", system: "Supratours Coach", operator: "ONCF / Supratours", lines: "Rail-connected intercity coaches (Agadir, Essaouira, Dakhla, etc.)", website: "https://www.supratours.ma" },
];

export const MOROCCO_PETIT_TAXI_COLORS: readonly PetitTaxiColorEntry[] = [
  { city: "Casablanca", color: "Red", colorAr: "أحمر", regionCode: "06" },
  { city: "Rabat", color: "Blue", colorAr: "أزرق", regionCode: "04" },
  { city: "Salé", color: "Yellow", colorAr: "أصفر", regionCode: "04" },
  { city: "Témara", color: "Yellow / Ochre", colorAr: "أصفر", regionCode: "04" },
  { city: "Marrakech", color: "Beige / Ochre", colorAr: "بيج", regionCode: "07" },
  { city: "Fès", color: "Red", colorAr: "أحمر", regionCode: "03" },
  { city: "Meknès", color: "Sky Blue", colorAr: "أزرق سماوي", regionCode: "03" },
  { city: "Tanger", color: "Light Blue (Yellow stripe)", colorAr: "أزرق فاتح مع خط أصفر", regionCode: "01" },
  { city: "Tétouan", color: "Yellow", colorAr: "أصفر", regionCode: "01" },
  { city: "Agadir", color: "Orange", colorAr: "برتقالي", regionCode: "09" },
  { city: "Oujda", color: "Red", colorAr: "أحمر", regionCode: "02" },
  { city: "Nador", color: "Red", colorAr: "أحمر", regionCode: "02" },
  { city: "Kénitra", color: "Green", colorAr: "أخضر", regionCode: "04" },
  { city: "Mohammedia", color: "Red", colorAr: "أحمر", regionCode: "06" },
  { city: "El Jadida", color: "Navy Blue", colorAr: "أزرق داكن", regionCode: "06" },
  { city: "Safi", color: "Green / Light Blue", colorAr: "أخضر", regionCode: "07" },
  { city: "Essaouira", color: "Blue", colorAr: "أزرق", regionCode: "07" },
  { city: "Béni Mellal", color: "Dark Blue", colorAr: "أزرق داكن", regionCode: "05" },
  { city: "Ouarzazate", color: "Beige / White", colorAr: "بيج", regionCode: "08" },
  { city: "Errachidia", color: "Red / Beige", colorAr: "أحمر / بيج", regionCode: "08" },
  { city: "Chefchaouen", color: "Blue / White", colorAr: "أزرق", regionCode: "01" },
  { city: "Al Hoceima", color: "Blue", colorAr: "أزرق", regionCode: "01" },
  { city: "Ifrane", color: "Yellow / Green", colorAr: "أصفر", regionCode: "03" },
  { city: "Laâyoune", color: "Orange / Blue", colorAr: "برتقالي", regionCode: "11" },
  { city: "Dakhla", color: "Blue / White", colorAr: "أزرق / أبيض", regionCode: "12" },
];

export function findTransitInfo(query: string): {
  readonly transit: UrbanTransitEntry[];
  readonly taxis: PetitTaxiColorEntry[];
} {
  const q = query.trim().toLowerCase();
  if (!q) return { transit: [], taxis: [] };
  return {
    transit: MOROCCO_URBAN_TRANSIT.filter(
      (t) =>
        t.city.toLowerCase().includes(q) ||
        t.system.toLowerCase().includes(q) ||
        t.operator.toLowerCase().includes(q)
    ),
    taxis: MOROCCO_PETIT_TAXI_COLORS.filter(
      (t) =>
        t.city.toLowerCase().includes(q) ||
        t.color.toLowerCase().includes(q) ||
        t.colorAr.includes(query.trim())
    ),
  };
}
