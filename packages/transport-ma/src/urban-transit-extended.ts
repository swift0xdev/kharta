/**
 * Detailed Urban Tramway & Busway (BRT) Station Lists for Casablanca, Rabat-Salé & Agadir.
 */

export interface UrbanStationLine {
  readonly network: "Casatramway" | "Casabusway" | "Tramway Rabat-Salé" | "Amalway Agadir";
  readonly lineCode: string;
  readonly colorHex: string;
  readonly lengthKm: number;
  readonly stations: readonly string[];
  readonly interchanges: readonly string[];
}

export const MOROCCO_URBAN_STATIONS_DETAIL: readonly UrbanStationLine[] = [
  {
    network: "Casatramway",
    lineCode: "T1",
    colorHex: "#dc2626",
    lengthKm: 23.5,
    stations: [
      "Sidi Moumen", "Ennassim", "Hay Raja", "Attacharouk", "Sidi Bernoussi",
      "Aïn Sebaâ", "Hay Mohammadi", "Ach-Chouhada", "Casa-Voyageurs",
      "Place Mohammed V", "Place des Nations Unies", "Marché Central",
      "Facultés", "Zenith", "Lissasfa",
    ],
    interchanges: ["Casa-Voyageurs (ONCF/LGV)", "Place des Nations Unies (T2/T3/T4)", "Facultés (BW1)"],
  },
  {
    network: "Casatramway",
    lineCode: "T2",
    colorHex: "#f59e0b",
    lengthKm: 22.5,
    stations: [
      "Sidi Bernoussi", "Aïn Sebaâ", "Hay Al Qods", "Beauséjour", "Anoual",
      "El Fida", "Derb Ghallef", "Riviera", "Ghandi", "Maârif", "Aïn Diab",
    ],
    interchanges: ["Aïn Sebaâ (T1)", "Anoual (T1)", "Derb Ghallef (T3/BW1)"],
  },
  {
    network: "Casatramway",
    lineCode: "T3",
    colorHex: "#0284c7",
    lengthKm: 14.0,
    stations: [
      "Casa-Port", "Marché Central", "Mohammed VI", "Hay El Wahda",
      "Idriss El Harti", "Hay Al Fath", "Salmia", "Lahraouiyine",
    ],
    interchanges: ["Casa-Port (ONCF)", "Marché Central (T1)", "Idriss El Harti (T4)"],
  },
  {
    network: "Casatramway",
    lineCode: "T4",
    colorHex: "#16a34a",
    lengthKm: 12.5,
    stations: [
      "Parc de la Ligue Arabe", "Mers Sultan", "Bd Mohammed VI",
      "Oulad Ziane", "Hay Hassani / Hay Moulay Rachid", "Mohammed Erradi",
    ],
    interchanges: ["Parc de la Ligue Arabe (T1)", "Oulad Ziane (Gare routière)"],
  },
  {
    network: "Casabusway",
    lineCode: "BW1",
    colorHex: "#7c3aed",
    lengthKm: 12.5,
    stations: [
      "Omar Al Khiam", "Beauséjour", "Laymoune", "Sidi Maârouf",
      "California", "Errahma", "Lissasfa Sud",
    ],
    interchanges: ["Beauséjour (T2)", "Facultés (T1)", "Sidi Maârouf (Casa Nearshore)"],
  },
  {
    network: "Casabusway",
    lineCode: "BW2",
    colorHex: "#db2777",
    lengthKm: 12.0,
    stations: [
      "Ghandi", "Maârif Extension", "Oulfa", "Hay Hassani", "Errahma", "Oulad Azzouz",
    ],
    interchanges: ["Ghandi (T2)", "Oulfa (BW1)"],
  },
  {
    network: "Tramway Rabat-Salé",
    lineCode: "L1",
    colorHex: "#0d9488",
    lengthKm: 11.7,
    stations: [
      "Hay Karima (Salé)", "Tabriquet", "Bab Lamrissa", "Pont Hassan II",
      "Place du 16 Novembre", "Gare de Rabat-Ville", "Bab Rouah",
      "Place Ibn Yassine", "Agdal-Avenue de France", "Madinat Al Irfane",
    ],
    interchanges: ["Gare de Rabat-Ville (ONCF)", "Pont Hassan II (L2)", "Madinat Al Irfane (ENSIAS/INPT/UM5)"],
  },
  {
    network: "Tramway Rabat-Salé",
    lineCode: "L2",
    colorHex: "#2563eb",
    lengthKm: 15.0,
    stations: [
      "Hôpital Moulay Youssef", "Yacoub El Mansour", "Akkari",
      "Place de Russie", "Bab El Had", "Pont Hassan II",
      "Bettana", "Hay Salam", "Kariat Oulad Moussa",
    ],
    interchanges: ["Pont Hassan II (L1)", "Bab El Had (Medina)"],
  },
  {
    network: "Amalway Agadir",
    lineCode: "BHNS-1",
    colorHex: "#ea580c",
    lengthKm: 15.5,
    stations: [
      "Port d'Agadir", "Avenue Hassan II", "Souk El Had", "Salam / Al Houda",
      "Faculté Ibn Zohr", "Dakhla", "Tikiouine",
    ],
    interchanges: ["Souk El Had", "Université Ibn Zohr", "Tikiouine Hub"],
  },
];

export function findUrbanStation(query: string): readonly {
  readonly network: string;
  readonly lineCode: string;
  readonly station: string;
}[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: { readonly network: string; readonly lineCode: string; readonly station: string }[] = [];
  for (const line of MOROCCO_URBAN_STATIONS_DETAIL) {
    for (const st of line.stations) {
      if (st.toLowerCase().includes(q)) {
        hits.push({ network: line.network, lineCode: line.lineCode, station: st });
      }
    }
  }
  return hits;
}
