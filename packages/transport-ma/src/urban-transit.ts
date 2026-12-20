/**
 * Urban mass-transit corridors in Morocco (Tramway & BRT).
 */
export interface UrbanTransitLine {
  readonly id: string;
  readonly city: string;
  readonly operator: string;
  readonly mode: "tram" | "brt";
  readonly line: string;
  readonly termini: readonly [string, string];
  readonly lengthKm: number;
  readonly stationsCount: number;
  readonly singleFareMad: number;
  readonly colorHex: string;
}

export const MOROCCO_URBAN_LINES: readonly UrbanTransitLine[] = [
  { id: "casa-t1", city: "Casablanca", operator: "Casa Tramway", mode: "tram", line: "T1", termini: ["Sidi Moumen", "Lissasfa"], lengthKm: 23.5, stationsCount: 38, singleFareMad: 8, colorHex: "#dc2626" },
  { id: "casa-t2", city: "Casablanca", operator: "Casa Tramway", mode: "tram", line: "T2", termini: ["Sidi Bernoussi", "Aïn Diab"], lengthKm: 22.5, stationsCount: 33, singleFareMad: 8, colorHex: "#0ea5e9" },
  { id: "casa-t3", city: "Casablanca", operator: "Casa Tramway", mode: "tram", line: "T3", termini: ["Gare Casa Port", "Hay Al Wahda"], lengthKm: 14, stationsCount: 20, singleFareMad: 8, colorHex: "#10b981" },
  { id: "casa-t4", city: "Casablanca", operator: "Casa Tramway", mode: "tram", line: "T4", termini: ["Parc de la Ligue Arabe", "Mohammed Erradi"], lengthKm: 12.5, stationsCount: 19, singleFareMad: 8, colorHex: "#8b5cf6" },
  { id: "casa-bw1", city: "Casablanca", operator: "Casabusway", mode: "brt", line: "BW1", termini: ["Salmia", "Lissasfa"], lengthKm: 12.5, stationsCount: 20, singleFareMad: 8, colorHex: "#f59e0b" },
  { id: "casa-bw2", city: "Casablanca", operator: "Casabusway", mode: "brt", line: "BW2", termini: ["Oulad Azzouz", "Mâarif"], lengthKm: 12, stationsCount: 22, singleFareMad: 8, colorHex: "#0f766e" },
  { id: "rabat-l1", city: "Rabat-Salé", operator: "Tramway Rabat-Salé", mode: "tram", line: "L1", termini: ["Hay Karima (Salé)", "Madinat Al Irfane (Rabat)"], lengthKm: 11.7, stationsCount: 22, singleFareMad: 6, colorHex: "#0284c7" },
  { id: "rabat-l2", city: "Rabat-Salé", operator: "Tramway Rabat-Salé", mode: "tram", line: "L2", termini: ["Hôpital Moulay Abdellah", "Yacoub El Mansour"], lengthKm: 15, stationsCount: 25, singleFareMad: 6, colorHex: "#16a34a" },
  { id: "agadir-b1", city: "Agadir", operator: "Amalway", mode: "brt", line: "B1", termini: ["Port d'Agadir", "Tikiouine"], lengthKm: 15.5, stationsCount: 35, singleFareMad: 5, colorHex: "#ea580c" },
  { id: "marrakech-bhns", city: "Marrakech", operator: "ALSA Marrakech", mode: "brt", line: "L19 / BHNS", termini: ["Aéroport Menara", "Place Jemaa El Fna / Bab Doukkala"], lengthKm: 8, stationsCount: 16, singleFareMad: 30, colorHex: "#b91c1c" },
];

export function listUrbanLinesByCity(city: string): UrbanTransitLine[] {
  const q = city.trim().toLowerCase();
  if (!q) return [...MOROCCO_URBAN_LINES];
  return MOROCCO_URBAN_LINES.filter((l) => l.city.toLowerCase().includes(q) || l.operator.toLowerCase().includes(q));
}
