/**
 * Detailed Moroccan Airports (ONDA), Commercial Ports (ANP / Tanger Med),
 * and Maritime Ferry Operator Crossings Reference Catalog.
 */

export interface AirportDetail {
  readonly iata: string;
  readonly icao: string;
  readonly name: string;
  readonly city: string;
  readonly regionCode: string;
  readonly runwayLengthM: number;
  readonly terminalCount: number;
  readonly annualCapacityMpax: number;
  readonly hasRailLink: boolean;
  readonly domesticHubs: readonly string[];
  readonly lon: number;
  readonly lat: number;
}

export interface PortDetail {
  readonly unlocode: string;
  readonly name: string;
  readonly city: string;
  readonly regionCode: string;
  readonly coast: "Mediterranean" | "Atlantic";
  readonly role: "container" | "bulk_phosphate" | "passenger" | "fishing" | "multi_purpose";
  readonly maxDraftM: number;
  readonly annualCapacityNote: string;
  readonly operator: string;
  readonly lon: number;
  readonly lat: number;
}

export interface FerryCrossingDetail {
  readonly fromPort: string;
  readonly toPort: string;
  readonly operators: readonly string[];
  readonly typicalDurationMin: number;
  readonly peakFrequencyPerDay: string;
  readonly indicativeCarPlusDriverMad: number;
  readonly marhabaActive: boolean;
}

export const MOROCCO_AIRPORTS_DETAIL: readonly AirportDetail[] = [
  { iata: "CMN", icao: "GMMN", name: "Mohammed V International", city: "Casablanca", regionCode: "06", runwayLengthM: 3720, terminalCount: 2, annualCapacityMpax: 14.0, hasRailLink: true, domesticHubs: ["AGA", "RAK", "TNG", "FEZ", "OUD", "NDR", "EUN", "VIL", "OZZ", "ERH", "GLN", "TTA"], lon: -7.5899, lat: 33.3675 },
  { iata: "RAK", icao: "GMME", name: "Marrakech-Ménara", city: "Marrakech", regionCode: "07", runwayLengthM: 3100, terminalCount: 2, annualCapacityMpax: 9.0, hasRailLink: false, domesticHubs: ["CMN", "TNG", "FEZ", "AGA", "OZZ", "EUN"], lon: -8.0363, lat: 31.6069 },
  { iata: "AGA", icao: "GMAD", name: "Agadir-Al Massira", city: "Agadir", regionCode: "09", runwayLengthM: 3200, terminalCount: 1, annualCapacityMpax: 3.0, hasRailLink: false, domesticHubs: ["CMN", "RAK", "TNG", "FEZ", "EUN", "VIL"], lon: -9.4131, lat: 30.325 },
  { iata: "TNG", icao: "GMTT", name: "Tanger-Ibn Battouta", city: "Tanger", regionCode: "01", runwayLengthM: 3500, terminalCount: 1, annualCapacityMpax: 2.0, hasRailLink: false, domesticHubs: ["CMN", "RAK", "AGA", "FEZ", "OUD", "NDR"], lon: -5.9169, lat: 35.7269 },
  { iata: "FEZ", icao: "GMFF", name: "Fès-Saïss", city: "Fès", regionCode: "03", runwayLengthM: 3200, terminalCount: 2, annualCapacityMpax: 2.5, hasRailLink: false, domesticHubs: ["CMN", "RAK", "AGA", "TNG"], lon: -4.9779, lat: 33.9273 },
  { iata: "RBA", icao: "GMME", name: "Rabat-Salé", city: "Rabat", regionCode: "04", runwayLengthM: 3500, terminalCount: 1, annualCapacityMpax: 1.5, hasRailLink: false, domesticHubs: ["AGA", "EUN"], lon: -6.7515, lat: 34.0515 },
  { iata: "OUD", icao: "GMFO", name: "Oujda-Angads", city: "Oujda", regionCode: "02", runwayLengthM: 3000, terminalCount: 1, annualCapacityMpax: 1.5, hasRailLink: false, domesticHubs: ["CMN", "TNG"], lon: -1.9239, lat: 34.7872 },
  { iata: "NDR", icao: "GMMW", name: "Nador-El Aroui", city: "Nador", regionCode: "02", runwayLengthM: 3000, terminalCount: 1, annualCapacityMpax: 1.2, hasRailLink: false, domesticHubs: ["CMN", "TNG"], lon: -3.0282, lat: 34.9888 },
  { iata: "EUN", icao: "GMML", name: "Hassan I Laâyoune", city: "Laâyoune", regionCode: "11", runwayLengthM: 2701, terminalCount: 1, annualCapacityMpax: 0.6, hasRailLink: false, domesticHubs: ["CMN", "AGA", "RBA", "RAK", "VIL"], lon: -13.2192, lat: 27.1517 },
  { iata: "VIL", icao: "GMMH", name: "Dakhla Airport", city: "Dakhla", regionCode: "12", runwayLengthM: 3000, terminalCount: 1, annualCapacityMpax: 0.5, hasRailLink: false, domesticHubs: ["CMN", "AGA", "EUN"], lon: -15.932, lat: 23.7183 },
  { iata: "OZZ", icao: "GMMZ", name: "Ouarzazate", city: "Ouarzazate", regionCode: "08", runwayLengthM: 3000, terminalCount: 1, annualCapacityMpax: 0.4, hasRailLink: false, domesticHubs: ["CMN", "RAK"], lon: -6.9094, lat: 30.9391 },
  { iata: "ERH", icao: "GMFK", name: "Moulay Ali Cherif", city: "Errachidia", regionCode: "08", runwayLengthM: 3200, terminalCount: 1, annualCapacityMpax: 0.3, hasRailLink: false, domesticHubs: ["CMN"], lon: -4.3983, lat: 31.9475 },
  { iata: "ESU", icao: "GMMI", name: "Essaouira-Mogador", city: "Essaouira", regionCode: "07", runwayLengthM: 2100, terminalCount: 1, annualCapacityMpax: 0.3, hasRailLink: false, domesticHubs: ["CMN"], lon: -9.6817, lat: 31.3975 },
  { iata: "AHU", icao: "GMTA", name: "Chérif Al Idrissi", city: "Al Hoceima", regionCode: "01", runwayLengthM: 2500, terminalCount: 1, annualCapacityMpax: 0.3, hasRailLink: false, domesticHubs: ["CMN", "TNG"], lon: -3.8395, lat: 35.1771 },
  { iata: "TTU", icao: "GMTN", name: "Tétouan-Sania Ramel", city: "Tétouan", regionCode: "01", runwayLengthM: 2300, terminalCount: 1, annualCapacityMpax: 0.3, hasRailLink: false, domesticHubs: ["CMN"], lon: -5.32, lat: 35.5943 },
  { iata: "GLN", icao: "GMAG", name: "Guelmim Airport", city: "Guelmim", regionCode: "10", runwayLengthM: 3040, terminalCount: 1, annualCapacityMpax: 0.2, hasRailLink: false, domesticHubs: ["CMN", "TTA"], lon: -10.0504, lat: 29.0266 },
  { iata: "TTA", icao: "GMAT", name: "Tan-Tan Plage Blanche", city: "Tan-Tan", regionCode: "10", runwayLengthM: 2000, terminalCount: 1, annualCapacityMpax: 0.15, hasRailLink: false, domesticHubs: ["CMN", "GLN"], lon: -11.1613, lat: 28.4482 },
  { iata: "BEM", icao: "GMMD", name: "Béni Mellal", city: "Béni Mellal", regionCode: "05", runwayLengthM: 2500, terminalCount: 1, annualCapacityMpax: 0.15, hasRailLink: false, domesticHubs: ["CMN"], lon: -6.3158, lat: 32.4006 },
];

export const MOROCCO_PORTS_DETAIL: readonly PortDetail[] = [
  { unlocode: "MAPTM", name: "Tanger Med", city: "Tanger Med", regionCode: "01", coast: "Mediterranean", role: "container", maxDraftM: 18.0, annualCapacityNote: "9M+ TEU container hub, #1 Africa & Mediterranean", operator: "TMPA / Maersk / Eurogate", lon: -5.5059, lat: 35.8813 },
  { unlocode: "MATNG", name: "Tanger-Ville", city: "Tanger", regionCode: "01", coast: "Mediterranean", role: "passenger", maxDraftM: 9.0, annualCapacityNote: "Fast ferry & cruise terminal", operator: "SAPT", lon: -5.805, lat: 35.788 },
  { unlocode: "MACAS", name: "Port de Casablanca", city: "Casablanca", regionCode: "06", coast: "Atlantic", role: "multi_purpose", maxDraftM: 14.0, annualCapacityNote: "Historic trade, grain, Ro-Ro & container port", operator: "ANP / Marsa Maroc", lon: -7.605, lat: 33.605 },
  { unlocode: "MAJFL", name: "Jorf Lasfar", city: "El Jadida", regionCode: "06", coast: "Atlantic", role: "bulk_phosphate", maxDraftM: 16.5, annualCapacityNote: "Major OCP chemical & phosphate export hub", operator: "ANP / OCP", lon: -8.63, lat: 33.116 },
  { unlocode: "MAMOH", name: "Port de Mohammedia", city: "Mohammedia", regionCode: "06", coast: "Atlantic", role: "bulk_phosphate", maxDraftM: 12.5, annualCapacityNote: "Energy & hydrocarbon terminal", operator: "ANP", lon: -7.392, lat: 33.71 },
  { unlocode: "MANDR", name: "Nador / Beni Ansar", city: "Nador", regionCode: "02", coast: "Mediterranean", role: "passenger", maxDraftM: 11.0, annualCapacityNote: "Rif passenger ferry + Nador West Med expansion", operator: "ANP / Marsa Maroc", lon: -2.931, lat: 35.266 },
  { unlocode: "MAAGA", name: "Port d'Agadir", city: "Agadir", regionCode: "09", coast: "Atlantic", role: "multi_purpose", maxDraftM: 12.0, annualCapacityNote: "Citrus/agri exports, fisheries & cruise dock", operator: "ANP / Marsa Maroc", lon: -9.625, lat: 30.42 },
  { unlocode: "MASFI", name: "Port de Safi", city: "Safi", regionCode: "07", coast: "Atlantic", role: "bulk_phosphate", maxDraftM: 15.0, annualCapacityNote: "New Safi energy/bulk port + fisheries", operator: "ANP", lon: -9.252, lat: 32.306 },
  { unlocode: "MAEUN", name: "Port de Laâyoune", city: "Laâyoune", regionCode: "11", coast: "Atlantic", role: "bulk_phosphate", maxDraftM: 11.0, annualCapacityNote: "Phosphate, sand & pelagic fishing hub", operator: "ANP / Marsa Maroc", lon: -13.418, lat: 27.094 },
  { unlocode: "MAVIL", name: "Port de Dakhla Atlantique (hub)", city: "Dakhla", regionCode: "12", coast: "Atlantic", role: "fishing", maxDraftM: 16.0, annualCapacityNote: "Deep-water Atlantic gateway under construction", operator: "ANP / Ministry of Equipment", lon: -15.955, lat: 23.68 },
  { unlocode: "MATTA", name: "Port de Tan-Tan", city: "Tan-Tan", regionCode: "10", coast: "Atlantic", role: "fishing", maxDraftM: 7.5, annualCapacityNote: "Coastal pelagic fishing & sardine processing", operator: "ANP", lon: -11.34, lat: 28.49 },
];

export const MOROCCO_FERRY_CROSSINGS: readonly FerryCrossingDetail[] = [
  { fromPort: "Tanger Med", toPort: "Algeciras (ES)", operators: ["Baléaria", "FRS", "AML", "Intershipping"], typicalDurationMin: 90, peakFrequencyPerDay: "24–36 sailings", indicativeCarPlusDriverMad: 1650, marhabaActive: true },
  { fromPort: "Tanger-Ville", toPort: "Tarifa (ES)", operators: ["FRS", "Intershipping"], typicalDurationMin: 60, peakFrequencyPerDay: "8–12 sailings", indicativeCarPlusDriverMad: 1450, marhabaActive: true },
  { fromPort: "Tanger Med", toPort: "Barcelona (ES)", operators: ["GNV", "Grimaldi"], typicalDurationMin: 1680, peakFrequencyPerDay: "3–4 / week", indicativeCarPlusDriverMad: 3900, marhabaActive: true },
  { fromPort: "Tanger Med", toPort: "Sète (FR)", operators: ["GNV", "La Méridionale"], typicalDurationMin: 2160, peakFrequencyPerDay: "2–3 / week", indicativeCarPlusDriverMad: 4800, marhabaActive: true },
  { fromPort: "Nador", toPort: "Almería (ES)", operators: ["Baléaria", "Naviera Armas", "Trasmediterránea"], typicalDurationMin: 480, peakFrequencyPerDay: "2–4 sailings", indicativeCarPlusDriverMad: 2800, marhabaActive: true },
  { fromPort: "Nador", toPort: "Sète (FR)", operators: ["GNV"], typicalDurationMin: 2220, peakFrequencyPerDay: "1–2 / week", indicativeCarPlusDriverMad: 5100, marhabaActive: true },
  { fromPort: "Al Hoceima", toPort: "Motril (ES)", operators: ["Naviera Armas"], typicalDurationMin: 300, peakFrequencyPerDay: "Seasonal daily", indicativeCarPlusDriverMad: 2200, marhabaActive: true },
];
