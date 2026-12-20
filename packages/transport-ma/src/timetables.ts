/**
 * Indicative Offline ONCF & Al Boraq Rail Corridor Timetable Templates and Major Station Directory.
 * Note: Schedules are representative offline reference templates — verify live departures at oncf-voyages.ma.
 */

export interface RailCorridorSchedule {
  readonly id: string;
  readonly service: "Al Boraq LGV" | "Al Atlas" | "TNR" | "Train de Nuit";
  readonly fromId: string;
  readonly toId: string;
  readonly stops: readonly string[];
  readonly firstDepartureHHMM: string;
  readonly lastDepartureHHMM: string;
  readonly headwayMin: number;
  readonly avgDurationMin: number;
  readonly fareClass2Mad: number;
  readonly fareClass1Mad: number;
  readonly dailyRoundTripsApprox: number;
}

export interface RailStationInfo {
  readonly code: string;
  readonly name: string;
  readonly nameAr: string;
  readonly nodeId: string;
  readonly regionCode: string;
  readonly lon: number;
  readonly lat: number;
  readonly hasLgv: boolean;
  readonly hasParking: boolean;
  readonly hasWifi: boolean;
  readonly accessibility: boolean;
  readonly yearRenovated?: number;
}

export const ONCF_MAJOR_STATIONS: readonly RailStationInfo[] = [
  { code: "TNG-V", name: "Tanger-Ville", nameAr: "طنجة المدينة", nodeId: "tanger", regionCode: "01", lon: -5.7859, lat: 35.7717, hasLgv: true, hasParking: true, hasWifi: true, accessibility: true, yearRenovated: 2018 },
  { code: "KNT", name: "Kénitra", nameAr: "القنيطرة", nodeId: "kenitra", regionCode: "04", lon: -6.5882, lat: 34.2529, hasLgv: true, hasParking: true, hasWifi: true, accessibility: true, yearRenovated: 2018 },
  { code: "RBT-A", name: "Rabat-Agdal", nameAr: "الرباط أكدال", nodeId: "rabat", regionCode: "04", lon: -6.8548, lat: 34.0022, hasLgv: true, hasParking: true, hasWifi: true, accessibility: true, yearRenovated: 2018 },
  { code: "RBT-V", name: "Rabat-Ville", nameAr: "الرباط المدينة", nodeId: "rabat", regionCode: "04", lon: -6.8355, lat: 34.0169, hasLgv: false, hasParking: true, hasWifi: true, accessibility: true },
  { code: "SLA", name: "Salé-Tabriquet", nameAr: "سلا تابريكت", nodeId: "rabat", regionCode: "04", lon: -6.7998, lat: 34.0518, hasLgv: false, hasParking: true, hasWifi: false, accessibility: true },
  { code: "MHM", name: "Mohammedia", nameAr: "المحمدية", nodeId: "mohammedia", regionCode: "06", lon: -7.3863, lat: 33.6948, hasLgv: false, hasParking: true, hasWifi: false, accessibility: true },
  { code: "CASA-V", name: "Casa-Voyageurs", nameAr: "الدار البيضاء المسافرون", nodeId: "casa", regionCode: "06", lon: -7.5902, lat: 33.59, hasLgv: true, hasParking: true, hasWifi: true, accessibility: true, yearRenovated: 2018 },
  { code: "CASA-P", name: "Casa-Port", nameAr: "الدار البيضاء الميناء", nodeId: "casa", regionCode: "06", lon: -7.6122, lat: 33.5988, hasLgv: false, hasParking: true, hasWifi: true, accessibility: true, yearRenovated: 2014 },
  { code: "CMN-A", name: "Aéroport Mohammed V", nameAr: "مطار محمد الخامس", nodeId: "casa", regionCode: "06", lon: -7.5867, lat: 33.3672, hasLgv: false, hasParking: true, hasWifi: true, accessibility: true },
  { code: "ELJ", name: "El Jadida", nameAr: "الجديدة", nodeId: "eljadida", regionCode: "06", lon: -8.5008, lat: 33.2188, hasLgv: false, hasParking: true, hasWifi: false, accessibility: true },
  { code: "BRD", name: "Berrechid", nameAr: "برشيد", nodeId: "berrechid", regionCode: "06", lon: -7.5892, lat: 33.2654, hasLgv: false, hasParking: false, hasWifi: false, accessibility: true },
  { code: "STT", name: "Settat", nameAr: "سطات", nodeId: "settat", regionCode: "06", lon: -7.6145, lat: 33.0053, hasLgv: false, hasParking: true, hasWifi: false, accessibility: true },
  { code: "BG", name: "Benguérir", nameAr: "ابن جرير", nodeId: "marrakech", regionCode: "07", lon: -7.9585, lat: 32.2389, hasLgv: false, hasParking: true, hasWifi: true, accessibility: true, yearRenovated: 2019 },
  { code: "RAK", name: "Marrakech", nameAr: "مراكش", nodeId: "marrakech", regionCode: "07", lon: -8.0176, lat: 31.6311, hasLgv: false, hasParking: true, hasWifi: true, accessibility: true, yearRenovated: 2008 },
  { code: "SFI", name: "Safi", nameAr: "آسفي", nodeId: "safi", regionCode: "07", lon: -9.2392, lat: 32.2994, hasLgv: false, hasParking: true, hasWifi: false, accessibility: true },
  { code: "KBG", name: "Khouribga", nameAr: "خريبكة", nodeId: "khouribga", regionCode: "05", lon: -6.9062, lat: 32.8819, hasLgv: false, hasParking: true, hasWifi: false, accessibility: true },
  { code: "SDK", name: "Sidi Kacem", nameAr: "سيدي قاسم", nodeId: "kenitra", regionCode: "04", lon: -5.7082, lat: 34.2225, hasLgv: false, hasParking: false, hasWifi: false, accessibility: true },
  { code: "MK", name: "Meknès", nameAr: "مكناس", nodeId: "meknes", regionCode: "03", lon: -5.533, lat: 33.8939, hasLgv: false, hasParking: true, hasWifi: false, accessibility: true },
  { code: "FES", name: "Fès-Ville", nameAr: "فاس المدينة", nodeId: "fes", regionCode: "03", lon: -5.0046, lat: 34.0471, hasLgv: false, hasParking: true, hasWifi: true, accessibility: true, yearRenovated: 2009 },
  { code: "TZA", name: "Taza", nameAr: "تازة", nodeId: "taza", regionCode: "03", lon: -4.01, lat: 34.231, hasLgv: false, hasParking: true, hasWifi: false, accessibility: true },
  { code: "TRT", name: "Taourirt", nameAr: "تاوريرت", nodeId: "oujda", regionCode: "02", lon: -2.898, lat: 34.413, hasLgv: false, hasParking: true, hasWifi: false, accessibility: true },
  { code: "NDR", name: "Nador-Ville", nameAr: "الناظور المدينة", nodeId: "nador", regionCode: "02", lon: -2.933, lat: 35.161, hasLgv: false, hasParking: true, hasWifi: false, accessibility: true },
  { code: "OUD", name: "Oujda", nameAr: "وجدة", nodeId: "oujda", regionCode: "02", lon: -1.919, lat: 34.6822, hasLgv: false, hasParking: true, hasWifi: true, accessibility: true, yearRenovated: 2018 },
];

export const ONCF_CORRIDOR_SCHEDULES: readonly RailCorridorSchedule[] = [
  {
    id: "lgv-tanger-casa",
    service: "Al Boraq LGV",
    fromId: "tanger",
    toId: "casa",
    stops: ["TNG-V", "KNT", "RBT-A", "CASA-V"],
    firstDepartureHHMM: "06:00",
    lastDepartureHHMM: "21:00",
    headwayMin: 60,
    avgDurationMin: 130,
    fareClass2Mad: 165,
    fareClass1Mad: 265,
    dailyRoundTripsApprox: 15,
  },
  {
    id: "tnr-rabat-casa",
    service: "TNR",
    fromId: "rabat",
    toId: "casa",
    stops: ["KNT", "SLA", "RBT-V", "RBT-A", "MHM", "CASA-V", "CASA-P"],
    firstDepartureHHMM: "05:15",
    lastDepartureHHMM: "22:45",
    headwayMin: 30,
    avgDurationMin: 60,
    fareClass2Mad: 40,
    fareClass1Mad: 62,
    dailyRoundTripsApprox: 34,
  },
  {
    id: "tnr-casa-cmn",
    service: "TNR",
    fromId: "casa",
    toId: "casa",
    stops: ["CASA-P", "CASA-V", "CMN-A"],
    firstDepartureHHMM: "04:50",
    lastDepartureHHMM: "22:50",
    headwayMin: 60,
    avgDurationMin: 42,
    fareClass2Mad: 50,
    fareClass1Mad: 75,
    dailyRoundTripsApprox: 18,
  },
  {
    id: "atlas-casa-marrakech",
    service: "Al Atlas",
    fromId: "casa",
    toId: "marrakech",
    stops: ["CASA-V", "BRD", "STT", "BG", "RAK"],
    firstDepartureHHMM: "05:50",
    lastDepartureHHMM: "20:50",
    headwayMin: 120,
    avgDurationMin: 165,
    fareClass2Mad: 105,
    fareClass1Mad: 165,
    dailyRoundTripsApprox: 10,
  },
  {
    id: "atlas-casa-fes",
    service: "Al Atlas",
    fromId: "casa",
    toId: "fes",
    stops: ["CASA-V", "MHM", "RBT-A", "RBT-V", "KNT", "SDK", "MK", "FES"],
    firstDepartureHHMM: "06:15",
    lastDepartureHHMM: "20:15",
    headwayMin: 60,
    avgDurationMin: 225,
    fareClass2Mad: 125,
    fareClass1Mad: 195,
    dailyRoundTripsApprox: 14,
  },
  {
    id: "atlas-fes-oujda",
    service: "Al Atlas",
    fromId: "fes",
    toId: "oujda",
    stops: ["FES", "TZA", "TRT", "OUD"],
    firstDepartureHHMM: "07:00",
    lastDepartureHHMM: "18:30",
    headwayMin: 240,
    avgDurationMin: 330,
    fareClass2Mad: 138,
    fareClass1Mad: 215,
    dailyRoundTripsApprox: 3,
  },
  {
    id: "atlas-fes-nador",
    service: "Al Atlas",
    fromId: "fes",
    toId: "nador",
    stops: ["FES", "TZA", "TRT", "NDR"],
    firstDepartureHHMM: "08:00",
    lastDepartureHHMM: "17:00",
    headwayMin: 300,
    avgDurationMin: 325,
    fareClass2Mad: 135,
    fareClass1Mad: 210,
    dailyRoundTripsApprox: 2,
  },
  {
    id: "night-casa-oujda",
    service: "Train de Nuit",
    fromId: "casa",
    toId: "oujda",
    stops: ["CASA-V", "RBT-V", "KNT", "MK", "FES", "TZA", "TRT", "OUD"],
    firstDepartureHHMM: "21:15",
    lastDepartureHHMM: "21:15",
    headwayMin: 1440,
    avgDurationMin: 560,
    fareClass2Mad: 210,
    fareClass1Mad: 370,
    dailyRoundTripsApprox: 1,
  },
  {
    id: "tnr-casa-eljadida",
    service: "TNR",
    fromId: "casa",
    toId: "eljadida",
    stops: ["CASA-P", "CASA-V", "ELJ"],
    firstDepartureHHMM: "06:30",
    lastDepartureHHMM: "20:30",
    headwayMin: 120,
    avgDurationMin: 80,
    fareClass2Mad: 42,
    fareClass1Mad: 65,
    dailyRoundTripsApprox: 8,
  },
  {
    id: "atlas-casa-khouribga",
    service: "Al Atlas",
    fromId: "casa",
    toId: "khouribga",
    stops: ["CASA-V", "BRD", "KBG"],
    firstDepartureHHMM: "07:10",
    lastDepartureHHMM: "18:40",
    headwayMin: 360,
    avgDurationMin: 120,
    fareClass2Mad: 60,
    fareClass1Mad: 95,
    dailyRoundTripsApprox: 2,
  },
];

function parseHHMM(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

function fmtHHMM(totalMin: number): string {
  const wrapped = ((totalMin % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * Generate indicative departure times for a rail corridor starting after a given HH:MM.
 */
export function generateCorridorDepartures(
  corridorId: string,
  afterHHMM = "06:00",
  limit = 6
): readonly {
  readonly service: string;
  readonly departure: string;
  readonly arrival: string;
  readonly durationMin: number;
  readonly fareClass2Mad: number;
  readonly fareClass1Mad: number;
}[] {
  const c = ONCF_CORRIDOR_SCHEDULES.find((s) => s.id === corridorId);
  if (!c) return [];
  const start = parseHHMM(c.firstDepartureHHMM);
  const end = parseHHMM(c.lastDepartureHHMM);
  const cutoff = parseHHMM(afterHHMM);
  const out: {
    readonly service: string;
    readonly departure: string;
    readonly arrival: string;
    readonly durationMin: number;
    readonly fareClass2Mad: number;
    readonly fareClass1Mad: number;
  }[] = [];
  for (let t = start; t <= end && out.length < limit; t += c.headwayMin) {
    if (t >= cutoff) {
      out.push({
        service: c.service,
        departure: fmtHHMM(t),
        arrival: fmtHHMM(t + c.avgDurationMin),
        durationMin: c.avgDurationMin,
        fareClass2Mad: c.fareClass2Mad,
        fareClass1Mad: c.fareClass1Mad,
      });
    }
    if (c.headwayMin >= 1440) break;
  }
  return out;
}

export function findRailStations(query: string): readonly RailStationInfo[] {
  const q = query.trim().toLowerCase();
  if (!q) return ONCF_MAJOR_STATIONS;
  return ONCF_MAJOR_STATIONS.filter(
    (s) =>
      s.code.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q) ||
      s.nameAr.includes(q) ||
      s.nodeId.includes(q)
  );
}
