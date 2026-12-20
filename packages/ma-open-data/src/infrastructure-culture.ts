/**
 * Public Moroccan Infrastructure & Cultural Heritage Open Reference Catalog:
 * - Major Dams / Barrages
 * - Utility-Scale Solar & Wind Energy Parks
 * - Major Football Stadiums (incl. AFCON 2025 / FIFA 2030 venues)
 * - UNESCO World Heritage Sites
 * - Key Museums & Public University Hospitals (CHUs)
 */

export interface InfrastructureAsset {
  readonly id: string;
  readonly name: string;
  readonly category: "dam" | "renewable" | "stadium" | "unesco" | "museum" | "chu";
  readonly city: string;
  readonly regionCode: string;
  readonly lon: number;
  readonly lat: number;
  readonly metricLabel: string;
  readonly note: string;
}

export const MOROCCO_INFRASTRUCTURE_CULTURE: readonly InfrastructureAsset[] = [
  // Major Dams (Barrages)
  { id: "dam-wahda", name: "Barrage Al Wahda", category: "dam", city: "Taounate / Ouezzane", regionCode: "03", lon: -5.206, lat: 34.602, metricLabel: "3,522 Mm³", note: "Largest dam in Morocco & 2nd largest in Africa (Ouergha basin)." },
  { id: "dam-el-mansour", name: "Barrage Mansour Eddahbi", category: "dam", city: "Ouarzazate", regionCode: "08", lon: -6.78, lat: 30.92, metricLabel: "529 Mm³", note: "Regulates Drâa oasis valley irrigation." },
  { id: "dam-bin-el-ouidane", name: "Barrage Bin El Ouidane", category: "dam", city: "Azilal", regionCode: "05", lon: -6.462, lat: 32.106, metricLabel: "1,384 Mm³", note: "Iconic arch dam powering Afourer pumped-storage hydro." },
  { id: "dam-idris1", name: "Barrage Idriss I", category: "dam", city: "Fès / Taounate", regionCode: "03", lon: -4.77, lat: 34.18, metricLabel: "1,186 Mm³", note: "Major Inaouène / Sebou water reserve." },
  { id: "dam-al-massira", name: "Barrage Al Massira", category: "dam", city: "Settat", regionCode: "06", lon: -7.61, lat: 32.47, metricLabel: "2,657 Mm³", note: "Critical potable & agri supply for Casablanca-Settat." },
  { id: "dam-sidi-mohamed", name: "Barrage Sidi Mohammed Ben Abdellah", category: "dam", city: "Rabat", regionCode: "04", lon: -6.75, lat: 33.94, metricLabel: "975 Mm³", note: "Bouregreg supply serving Rabat–Salé–Casa coastal axis." },
  { id: "dam-youssef-ben-tachfine", name: "Barrage Youssef Ben Tachfine", category: "dam", city: "Tiznit", regionCode: "09", lon: -9.49, lat: 29.84, metricLabel: "298 Mm³", note: "Irrigates Souss-Massa agricultural plains." },
  { id: "dam-hassan-addakhil", name: "Barrage Hassan Addakhil", category: "dam", city: "Errachidia", regionCode: "08", lon: -4.46, lat: 32.02, metricLabel: "347 Mm³", note: "Protects & feeds Tafilalet palm oasis." },

  // Utility Solar & Wind Parks (MASEN / ONEE)
  { id: "re-noor-ouarzazate", name: "Noor Ouarzazate Solar Complex", category: "renewable", city: "Ouarzazate", regionCode: "08", lon: -6.866, lat: 30.996, metricLabel: "580 MW", note: "World-class CSP molten-salt storage + PV complex." },
  { id: "re-noor-midelt", name: "Noor Midelt Hybrid Solar", category: "renewable", city: "Midelt", regionCode: "08", lon: -4.85, lat: 32.81, metricLabel: "800+ MW planned", note: "Next-gen hybrid PV + CSP thermal storage site." },
  { id: "re-noor-laayoune", name: "Noor Laâyoune I PV", category: "renewable", city: "Laâyoune", regionCode: "11", lon: -13.12, lat: 27.18, metricLabel: "80 MW", note: "Saharan solar plant supplying southern grid." },
  { id: "re-noor-boujdour", name: "Noor Boujdour I PV", category: "renewable", city: "Boujdour", regionCode: "11", lon: -14.43, lat: 26.15, metricLabel: "20 MW", note: "Coastal utility PV station." },
  { id: "re-tarfaya-wind", name: "Parc Éolien de Tarfaya", category: "renewable", city: "Tarfaya", regionCode: "11", lon: -12.92, lat: 27.84, metricLabel: "301 MW", note: "131 wind turbines along Atlantic trade-wind corridor." },
  { id: "re-boujdour-wind", name: "Parc Éolien de Boujdour", category: "renewable", city: "Boujdour", regionCode: "11", lon: -14.37, lat: 26.07, metricLabel: "300 MW", note: "Major integrated wind program installation." },
  { id: "re-koudia-al-baida", name: "Koudia Al Baida (repowered)", category: "renewable", city: "Tanger / Tétouan", regionCode: "01", lon: -5.49, lat: 35.67, metricLabel: "100 MW", note: "Historic pioneer wind farm of Africa, recently modernized." },
  { id: "re-taza-wind", name: "Parc Éolien de Taza", category: "renewable", city: "Taza", regionCode: "03", lon: -4.05, lat: 34.25, metricLabel: "87 MW", note: "Rif–Atlas pass wind generation." },

  // Major Stadiums (incl. AFCON 2025 / FIFA World Cup 2030 venues)
  { id: "st-ibn-batouta", name: "Grand Stade Ibn Batouta", category: "stadium", city: "Tanger", regionCode: "01", lon: -5.858, lat: 35.741, metricLabel: "~75,000 seats", note: "Expanded major northern football & athletics arena." },
  { id: "st-moulay-abdellah", name: "Complexe Prince Moulay Abdellah", category: "stadium", city: "Rabat", regionCode: "04", lon: -6.889, lat: 33.96, metricLabel: "~69,500 seats", note: "Rebuilt flagship national stadium." },
  { id: "st-hassan-2", name: "Grand Stade Hassan II (Benslimane)", category: "stadium", city: "Benslimane / Casablanca", regionCode: "06", lon: -7.12, lat: 33.61, metricLabel: "~115,000 planned", note: "Flagship 2030 World Cup mega-stadium under construction." },
  { id: "st-d-honneur-casa", name: "Stade Mohammed V", category: "stadium", city: "Casablanca", regionCode: "06", lon: -7.647, lat: 33.583, metricLabel: "~45,000 seats", note: "Historic Maârif home of Wydad & Raja." },
  { id: "st-marrakech", name: "Grand Stade de Marrakech", category: "stadium", city: "Marrakech", regionCode: "07", lon: -7.98, lat: 31.706, metricLabel: "~45,240 seats", note: "International venue north of Marrakech." },
  { id: "st-adrar", name: "Grand Stade d'Agadir (Adrar)", category: "stadium", city: "Agadir", regionCode: "09", lon: -9.545, lat: 30.427, metricLabel: "~45,480 seats", note: "Modern coastal arena overlooking High Atlas foothills." },
  { id: "st-fes", name: "Complexe Sportif de Fès", category: "stadium", city: "Fès", regionCode: "03", lon: -4.968, lat: 34.003, metricLabel: "~45,000 seats", note: "Regional stadium serving Fès-Meknès." },

  // UNESCO World Heritage Sites (9)
  { id: "u-fes", name: "Médina de Fès", category: "unesco", city: "Fès", regionCode: "03", lon: -4.974, lat: 34.065, metricLabel: "Inscribed 1981", note: "World's largest car-free medieval urban medina." },
  { id: "u-marrakech", name: "Médina de Marrakech", category: "unesco", city: "Marrakech", regionCode: "07", lon: -7.989, lat: 31.626, metricLabel: "Inscribed 1985", note: "Koutoubia, Jemaa el-Fna & historic riads." },
  { id: "u-ait-ben-haddou", name: "Ksar d'Aït-Ben-Haddou", category: "unesco", city: "Ouarzazate", regionCode: "08", lon: -7.13, lat: 31.047, metricLabel: "Inscribed 1987", note: "Iconic earthen-clay southern fortified village." },
  { id: "u-meknes", name: "Ville historique de Meknès", category: "unesco", city: "Meknès", regionCode: "03", lon: -5.556, lat: 33.893, metricLabel: "Inscribed 1996", note: "Bab Mansour & Moulay Ismaïl imperial granaries." },
  { id: "u-volubilis", name: "Site archéologique de Volubilis (Walili)", category: "unesco", city: "Meknès / Moulay Idriss", regionCode: "03", lon: -5.554, lat: 34.073, metricLabel: "Inscribed 1997", note: "Best-preserved Roman mosaics in North Africa." },
  { id: "u-tetouan", name: "Médina de Tétouan", category: "unesco", city: "Tétouan", regionCode: "01", lon: -5.367, lat: 35.57, metricLabel: "Inscribed 1997", note: "Andalusian-influenced whitewashed medina." },
  { id: "u-essaouira", name: "Médina d'Essaouira (Mogador)", category: "unesco", city: "Essaouira", regionCode: "07", lon: -9.77, lat: 31.514, metricLabel: "Inscribed 2001", note: "18th-century fortified Atlantic trading port." },
  { id: "u-el-jadida", name: "Cité portugaise de Mazagan (El Jadida)", category: "unesco", city: "El Jadida", regionCode: "06", lon: -8.502, lat: 33.255, metricLabel: "Inscribed 2004", note: "Renaissance cistern & coastal bastion." },
  { id: "u-rabat", name: "Rabat, capitale moderne et ville historique", category: "unesco", city: "Rabat", regionCode: "04", lon: -6.832, lat: 34.027, metricLabel: "Inscribed 2012", note: "Kasbah des Oudayas, Tour Hassan & Ville Nouvelle." },

  // Museums & Cultural Landmarks
  { id: "m-mmvi", name: "Musée Mohammed VI d'Art Moderne et Contemporain", category: "museum", city: "Rabat", regionCode: "04", lon: -6.831, lat: 34.017, metricLabel: "Fine Art", note: "First major national contemporary art museum." },
  { id: "m-yves-saint-laurent", name: "Musée Yves Saint Laurent & Jardin Majorelle", category: "museum", city: "Marrakech", regionCode: "07", lon: -8.003, lat: 31.642, metricLabel: "Design / Botanical", note: "Iconic Majorelle cobalt botanical landmark." },
  { id: "m-batha", name: "Musée Batha", category: "museum", city: "Fès", regionCode: "03", lon: -4.982, lat: 34.061, metricLabel: "Islamic Arts", note: "Hispano-Moresque ceramics, woodwork & textiles." },
  { id: "m-kasbah-tanger", name: "Musée de la Kasbah des Cultures Méditerranéennes", category: "museum", city: "Tanger", regionCode: "01", lon: -5.812, lat: 35.788, metricLabel: "Mediterranean", note: "Former Sultan's palace overlooking the Strait." },
  { id: "m-amazigh-agadir", name: "Musée du Patrimoine Amazigh", category: "museum", city: "Agadir", regionCode: "09", lon: -9.598, lat: 30.422, metricLabel: "Amazigh Heritage", note: "Jewelry, carpets, manuscripts & Souss heritage." },

  // Public University Hospitals (CHUs)
  { id: "chu-ibn-rochd", name: "CHU Ibn Rochd", category: "chu", city: "Casablanca", regionCode: "06", lon: -7.624, lat: 33.586, metricLabel: "Tertiary Care", note: "Primary referral university hospital in Casablanca." },
  { id: "chu-ibn-sina", name: "CHU Ibn Sina", category: "chu", city: "Rabat", regionCode: "04", lon: -6.847, lat: 33.991, metricLabel: "Tertiary Care", note: "National flagship hospital & oncology center." },
  { id: "chu-mohammed-vi-rak", name: "CHU Mohammed VI", category: "chu", city: "Marrakech", regionCode: "07", lon: -8.015, lat: 31.65, metricLabel: "Tertiary Care", note: "University referral hub for Marrakech-Safi." },
  { id: "chu-hassan-ii", name: "CHU Hassan II", category: "chu", city: "Fès", regionCode: "03", lon: -4.961, lat: 34.006, metricLabel: "Tertiary Care", note: "Serves Fès-Meknès and adjacent mountain provinces." },
  { id: "chu-mohammed-vi-oud", name: "CHU Mohammed VI", category: "chu", city: "Oujda", regionCode: "02", lon: -1.918, lat: 34.652, metricLabel: "Tertiary Care", note: "Oriental regional medical center." },
  { id: "chu-mohammed-vi-tng", name: "CHU Mohammed VI", category: "chu", city: "Tanger", regionCode: "01", lon: -5.845, lat: 35.724, metricLabel: "Tertiary Care", note: "Modern northern tertiary hospital complex." },
  { id: "chu-souss-massa", name: "CHU Souss-Massa", category: "chu", city: "Agadir", regionCode: "09", lon: -9.55, lat: 30.405, metricLabel: "Tertiary Care", note: "Regional referral hub serving southern provinces." },
  { id: "chu-laayoune", name: "CHU de Laâyoune", category: "chu", city: "Laâyoune", regionCode: "11", lon: -13.19, lat: 27.14, metricLabel: "Tertiary Care", note: "Flagship southern Sahara teaching hospital." },
];

export function findInfrastructure(
  query: string,
  category?: InfrastructureAsset["category"]
): readonly InfrastructureAsset[] {
  const q = query.trim().toLowerCase();
  return MOROCCO_INFRASTRUCTURE_CULTURE.filter((a) => {
    if (category && a.category !== category) return false;
    if (!q) return true;
    return (
      a.name.toLowerCase().includes(q) ||
      a.city.toLowerCase().includes(q) ||
      a.regionCode === q ||
      a.note.toLowerCase().includes(q)
    );
  });
}
