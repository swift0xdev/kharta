/**
 * Comprehensive regional intelligence profiles for Morocco's 12 official administrative regions
 * (2015 territorial division, RGPH 2024 aligned identifiers, economic pillars & logistics gateways).
 */

export interface MoroccoRegionProfile {
  readonly code: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly nameZgh: string;
  readonly capital: string;
  readonly mainPlateCodes: readonly number[];
  readonly mainPhoneArea: string;
  readonly airports: readonly string[];
  readonly majorPorts: readonly string[];
  readonly economicPillars: readonly string[];
  readonly keyUniversities: readonly string[];
  readonly criWebsite: string;
}

export const MOROCCO_12_REGION_PROFILES: readonly MoroccoRegionProfile[] = [
  {
    code: "01",
    nameFr: "Tanger-Tétouan-Al Hoceima",
    nameAr: "طنجة تطوان الحسيمة",
    nameZgh: "ⵟⴰⵏⵊⴰ ⵜⵉⵟⵟⴰⵡⵉⵏ ⵍⵃⵓⵙⵉⵎⴰ",
    capital: "Tanger",
    mainPlateCodes: [40, 41, 42, 43, 44, 45, 75, 78],
    mainPhoneArea: "0539",
    airports: ["TNG", "TTU", "AHU"],
    majorPorts: ["MAPTM"],
    economicPillars: ["Automotive (Renault/TFZ)", "Port & Logistics (Tanger Med)", "Textiles", "Offshoring", "Tourism"],
    keyUniversities: ["UAE"],
    criWebsite: "https://www.investangier.com",
  },
  {
    code: "02",
    nameFr: "Oriental",
    nameAr: "الشرق",
    nameZgh: "ⵜⴰⴳⵎⵓⴹⵜ",
    capital: "Oujda",
    mainPlateCodes: [48, 49, 50, 51, 52, 53, 76, 77],
    mainPhoneArea: "0536",
    airports: ["OUD", "NDR"],
    majorPorts: ["MANDR"],
    economicPillars: ["Agri-food (Berkane citrus)", "Nador West Med", "Clean Energy", "Tourism (Saïdia)", "Services"],
    keyUniversities: ["UMP"],
    criWebsite: "https://www.orientalinvest.ma",
  },
  {
    code: "03",
    nameFr: "Fès-Meknès",
    nameAr: "فاس مكناس",
    nameZgh: "ⴼⴰⵙ ⵎⴽⵏⴰⵙ",
    capital: "Fès",
    mainPlateCodes: [15, 16, 17, 18, 19, 20, 21, 22, 23, 46, 47],
    mainPhoneArea: "0535",
    airports: ["FEZ"],
    majorPorts: [],
    economicPillars: ["Agri-industry (Agropolis)", "Artisanat & Leather", "Cultural Tourism", "Offshoring (Fès Shore)", "Education"],
    keyUniversities: ["USMBA", "UMI", "AUI"],
    criWebsite: "https://www.fesmeknesinvest.ma",
  },
  {
    code: "04",
    nameFr: "Rabat-Salé-Kénitra",
    nameAr: "الرباط سلا القنيطرة",
    nameZgh: "ⵕⵕⴱⴰⵟ ⵙⵍⴰ ⵇⵏⵉⵟⵔⴰ",
    capital: "Rabat",
    mainPlateCodes: [1, 2, 3, 4, 5, 59, 60, 79],
    mainPhoneArea: "0537",
    airports: ["RBA"],
    majorPorts: ["MAKEN"],
    economicPillars: ["Public Administration", "Automotive (AFZ Kénitra)", "Tech & Offshoring (Technopolis)", "Higher Education", "Agriculture (Gharb)"],
    keyUniversities: ["UM5", "UIT", "UIR"],
    criWebsite: "https://www.rabatinvest.ma",
  },
  {
    code: "05",
    nameFr: "Béni Mellal-Khénifra",
    nameAr: "بني ملال خنيفرة",
    nameZgh: "ⴰⵢⵜ ⵎⵍⵍⴰⵍ ⵅⵏⵉⴼⵔⴰ",
    capital: "Béni Mellal",
    mainPlateCodes: [24, 57, 61, 62, 84],
    mainPhoneArea: "0523",
    airports: ["BEM"],
    majorPorts: [],
    economicPillars: ["Phosphates (Khouribga/OCP)", "Irrigated Agriculture (Tadla)", "Agri-processing", "Mountain Eco-tourism"],
    keyUniversities: ["USMS"],
    criWebsite: "https://www.coeurdumaroc.ma",
  },
  {
    code: "06",
    nameFr: "Casablanca-Settat",
    nameAr: "الدار البيضاء سطات",
    nameZgh: "ⴰⵏⴼⴰ ⵙⵟⵟⴰⵟ",
    capital: "Casablanca",
    mainPlateCodes: [6, 7, 8, 9, 10, 11, 12, 13, 14, 55, 56, 58, 72, 73, 74, 81, 82],
    mainPhoneArea: "0522",
    airports: ["CMN"],
    majorPorts: ["MACAS", "MAJFL", "MAMOH"],
    economicPillars: ["Finance & Banking (CFC)", "Aerospace (Midparc)", "Manufacturing", "Chemicals (Jorf Lasfar)", "Tech & Offshoring"],
    keyUniversities: ["UH2C", "UH1", "UCD"],
    criWebsite: "https://www.casainvest.ma",
  },
  {
    code: "07",
    nameFr: "Marrakech-Safi",
    nameAr: "مراكش آسفي",
    nameZgh: "ⵎⵕⵕⴰⴽⵛ ⴰⵙⴼⵉ",
    capital: "Marrakech",
    mainPlateCodes: [26, 27, 28, 29, 30, 31, 32, 54, 83, 85],
    mainPhoneArea: "0524",
    airports: ["RAK", "ESU"],
    majorPorts: ["MASFI"],
    economicPillars: ["Global Tourism & Hospitality", "Phosphates & Energy (Safi/Youssoufia)", "R&D & Green Tech (UM6P)", "Agriculture", "Crafts"],
    keyUniversities: ["UCA", "UM6P"],
    criWebsite: "https://www.marrakechinvest.ma",
  },
  {
    code: "08",
    nameFr: "Drâa-Tafilalet",
    nameAr: "درعة تافيلالت",
    nameZgh: "ⴷⵔⵄⴰ ⵜⴰⴼⵉⵍⴰⵍⵜ",
    capital: "Errachidia",
    mainPlateCodes: [25, 38, 39, 80, 86],
    mainPhoneArea: "0535",
    airports: ["OZZ", "ERH"],
    majorPorts: [],
    economicPillars: ["Solar Energy (Noor Ouarzazate)", "Cinema Studios", "Oasis Dates & Saffron", "Mining", "Desert Tourism"],
    keyUniversities: ["UMI"],
    criWebsite: "https://www.draatafilaletinvest.ma",
  },
  {
    code: "09",
    nameFr: "Souss-Massa",
    nameAr: "سوس ماسة",
    nameZgh: "ⵙⵓⵙ ⵎⴰⵙⵙⵜ",
    capital: "Agadir",
    mainPlateCodes: [33, 34, 35, 36, 37, 66, 89],
    mainPhoneArea: "0528",
    airports: ["AGA"],
    majorPorts: ["MAAGA"],
    economicPillars: ["Agri-food Export", "Fisheries (Haliopolis)", "Argan Cooperatives", "Seaside Tourism", "Tech Startups (Technopark)"],
    keyUniversities: ["UIZ"],
    criWebsite: "https://www.soussmassainvest.ma",
  },
  {
    code: "10",
    nameFr: "Guelmim-Oued Noun",
    nameAr: "كلميم واد نون",
    nameZgh: "ⴳⵓⵍⵎⵉⵎ ⵡⴰⴷ ⵏⵓⵏ",
    capital: "Guelmim",
    mainPlateCodes: [64, 65, 67, 87],
    mainPhoneArea: "0528",
    airports: ["GLN", "TTA"],
    majorPorts: ["MATTN"],
    economicPillars: ["Fisheries (Tan-Tan)", "Renewable Energy", "Livestock & Agriculture", "Saharan Heritage Tourism"],
    keyUniversities: ["UIZ"],
    criWebsite: "https://www.cri-guelmim.ma",
  },
  {
    code: "11",
    nameFr: "Laâyoune-Sakia El Hamra",
    nameAr: "العيون الساقية الحمراء",
    nameZgh: "ⵍⵄⵢⵓⵏ ⵜⴰⵔⴳⴰ ⵜⴰⵣⴳⴳⵯⴰⵖⵜ",
    capital: "Laâyoune",
    mainPlateCodes: [63, 68, 69, 88],
    mainPhoneArea: "0528",
    airports: ["EUN", "SMW"],
    majorPorts: ["MAEUN"],
    economicPillars: ["Phosphates (Bou Craa)", "Fisheries & Seafood Processing", "Wind & Solar Energy", "Regional Trade"],
    keyUniversities: ["UIZ"],
    criWebsite: "https://www.laayouneinvest.ma",
  },
  {
    code: "12",
    nameFr: "Dakhla-Oued Ed-Dahab",
    nameAr: "الداخلة وادي الذهب",
    nameZgh: "ⴷⴷⴰⵅⵍⴰ ⵡⴰⴷ ⴷⴷⴰⵀⴰⴱ",
    capital: "Dakhla",
    mainPlateCodes: [70, 71],
    mainPhoneArea: "0528",
    airports: ["VIL"],
    majorPorts: ["MAVIL"],
    economicPillars: ["Atlantic Fisheries", "Dakhla Atlantique Logistics Hub", "Green Hydrogen & Wind", "Water-sports & Eco-tourism", "Off-season Agri"],
    keyUniversities: ["UIZ"],
    criWebsite: "https://www.dakhlainvest.ma",
  },
];

export function findRegionProfile(query: string): MoroccoRegionProfile | null {
  const raw = query.trim();
  const q = raw.toLowerCase();
  if (!q) return null;
  return (
    MOROCCO_12_REGION_PROFILES.find(
      (r) =>
        r.code === q.padStart(2, "0") ||
        r.nameFr.toLowerCase().includes(q) ||
        r.nameAr.includes(raw) ||
        r.capital.toLowerCase() === q
    ) ?? null
  );
}
