/**
 * Verified offline Moroccan public directory:
 * national regulators, public agencies, major airports, maritime ports, ONCF rail stations,
 * public & flagship universities, and leading public-interest enterprises.
 *
 * Honesty guarantee: private company ICE/RC numbers are intentionally NOT fabricated here;
 * callers can link out to official OMPIC DirectInfo / DGI portals for live legal registry lookup.
 */

export interface PublicEntityEntry {
  readonly id: string;
  readonly acronym?: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly category: "regulator" | "public_enterprise" | "telecom" | "university" | "bvc_leader" | "media";
  readonly city: string;
  readonly regionCode: string;
  readonly website: string;
  readonly ticker?: string;
  readonly description: string;
  readonly aliases: readonly string[];
}

export interface AirportEntry {
  readonly iata: string;
  readonly icao: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly city: string;
  readonly regionCode: string;
  readonly lon: number;
  readonly lat: number;
  readonly kind: "international" | "domestic";
}

export interface PortEntry {
  readonly unlocode: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly city: string;
  readonly regionCode: string;
  readonly lon: number;
  readonly lat: number;
  readonly coast: "mediterranean" | "atlantic";
  readonly primaryRole: string;
}

export interface RailStationEntry {
  readonly id: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly city: string;
  readonly regionCode: string;
  readonly lon: number;
  readonly lat: number;
  readonly lgv: boolean;
}

export const MOROCCO_PUBLIC_ENTITIES: readonly PublicEntityEntry[] = [
  { id: "cndp", acronym: "CNDP", nameFr: "Commission Nationale de contrôle de la protection des Données à caractère Personnel", nameAr: "اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي", category: "regulator", city: "Rabat", regionCode: "04", website: "https://www.cndp.ma", description: "Moroccan data protection authority enforcing Loi 09-08.", aliases: ["cndp", "loi 09-08", "data protection"] },
  { id: "anrt", acronym: "ANRT", nameFr: "Agence Nationale de Réglementation des Télécommunications", nameAr: "الوكالة الوطنية لتقنين المواصلات", category: "regulator", city: "Rabat", regionCode: "04", website: "https://www.anrt.ma", description: "Telecoms regulator overseeing +212 numbering plan, MNP, and operators.", aliases: ["anrt", "telecom regulator"] },
  { id: "ompic", acronym: "OMPIC", nameFr: "Office Marocain de la Propriété Industrielle et Commerciale", nameAr: "المكتب المغربي للملكية الصناعية والتجارية", category: "regulator", city: "Casablanca", regionCode: "06", website: "https://www.ompic.ma", description: "Industrial property & national company registry (DirectInfo / ICE / trademarks).", aliases: ["ompic", "directinfo", "trademark", "registre du commerce"] },
  { id: "dgi", acronym: "DGI", nameFr: "Direction Générale des Impôts", nameAr: "المديرية العامة للضرائب", category: "regulator", city: "Rabat", regionCode: "04", website: "https://www.tax.gov.ma", description: "National tax authority (ICE, IF, IS, IR, TVA).", aliases: ["dgi", "impots", "tax", "الضرائب"] },
  { id: "ammc", acronym: "AMMC", nameFr: "Autorité Marocaine du Marché des Capitaux", nameAr: "الهيئة المغربية لسوق الرساميل", category: "regulator", city: "Rabat", regionCode: "04", website: "https://www.ammc.ma", description: "Capital markets regulator overseeing Casablanca Stock Exchange.", aliases: ["ammc", "cdvm", "markets"] },
  { id: "acaps", acronym: "ACAPS", nameFr: "Autorité de Contrôle des Assurances et de la Prévoyance Sociale", nameAr: "هيئة مراقبة التأمينات والاحتياط الاجتماعي", category: "regulator", city: "Rabat", regionCode: "04", website: "https://www.acaps.ma", description: "Insurance and social welfare supervisory authority.", aliases: ["acaps", "assurance"] },
  { id: "hcp", acronym: "HCP", nameFr: "Haut-Commissariat au Plan", nameAr: "المندوبية السامية للتخطيط", category: "regulator", city: "Rabat", regionCode: "04", website: "https://www.hcp.ma", description: "Official national statistics office publishing RGPH 2024 census data.", aliases: ["hcp", "rgph", "census", "statistiques"] },
  { id: "cnss", acronym: "CNSS", nameFr: "Caisse Nationale de Sécurité Sociale", nameAr: "الصندوق الوطني للضمان الاجتماعي", category: "public_enterprise", city: "Casablanca", regionCode: "06", website: "https://www.cnss.ma", description: "Private-sector social security & AMO fund.", aliases: ["cnss", "damancom", "amo", "الضمان الاجتماعي"] },
  { id: "ocp", acronym: "OCP", nameFr: "OCP Group (Office Chérifien des Phosphates)", nameAr: "المجمع الشريف للفوسفاط", category: "public_enterprise", city: "Casablanca", regionCode: "06", website: "https://www.ocpgroup.ma", description: "Global leader in phosphates and plant nutrition solutions.", aliases: ["ocp", "phosphate", "الفوسفاط"] },
  { id: "oncf", acronym: "ONCF", nameFr: "Office National des Chemins de Fer", nameAr: "المكتب الوطني للسكك الحديدية", category: "public_enterprise", city: "Rabat", regionCode: "04", website: "https://www.oncf.ma", description: "National railway operator including Al Boraq high-speed line.", aliases: ["oncf", "al boraq", "train", "tgv"] },
  { id: "onee", acronym: "ONEE", nameFr: "Office National de l'Électricité et de l'Eau Potable", nameAr: "المكتب الوطني للكهرباء والماء الصالح للشرب", category: "public_enterprise", city: "Casablanca", regionCode: "06", website: "https://www.one.org.ma", description: "National power & potable water utility.", aliases: ["onee", "one", "onep", "electricity", "water"] },
  { id: "adm", acronym: "ADM", nameFr: "Société Nationale des Autoroutes du Maroc", nameAr: "الشركة الوطنية للطرق السيارة بالمغرب", category: "public_enterprise", city: "Rabat", regionCode: "04", website: "https://www.adm.co.ma", description: "National motorway network operator (Jawaz toll tag).", aliases: ["adm", "jawaz", "autoroute"] },
  { id: "ram", acronym: "RAM", nameFr: "Royal Air Maroc", nameAr: "الخطوط الملكية المغربية", category: "public_enterprise", city: "Casablanca", regionCode: "06", website: "https://www.royalairmaroc.com", description: "Flag carrier airline of Morocco (oneworld member).", aliases: ["ram", "royal air maroc", "at"] },
  { id: "onda", acronym: "ONDA", nameFr: "Office National Des Aéroports", nameAr: "المكتب الوطني للمطارات", category: "public_enterprise", city: "Casablanca", regionCode: "06", website: "https://www.onda.ma", description: "Operator of Morocco's civil airports and airspace.", aliases: ["onda", "airports", "مطارات"] },
  { id: "tmsa", acronym: "TMSA", nameFr: "Tanger Med Special Agency", nameAr: "الوكالة الخاصة طنجة المتوسط", category: "public_enterprise", city: "Tanger", regionCode: "01", website: "https://www.tangermed.ma", description: "Developer & operator of Tanger Med port and industrial zones.", aliases: ["tmsa", "tanger med", "tangermed"] },
  { id: "masen", acronym: "MASEN", nameFr: "Moroccan Agency for Sustainable Energy", nameAr: "الوكالة المغربية للطاقة المستدامة", category: "public_enterprise", city: "Rabat", regionCode: "04", website: "https://www.masen.ma", description: "Leads Noor Ouarzazate solar and wind energy projects.", aliases: ["masen", "noor", "solar", "renewable"] },
  { id: "cdg", acronym: "CDG", nameFr: "Caisse de Dépôt et de Gestion", nameAr: "صندوق الإيداع والتدبير", category: "public_enterprise", city: "Rabat", regionCode: "04", website: "https://www.cdg.ma", description: "Long-term institutional investor and public savings custodian.", aliases: ["cdg", "caisse depot"] },
  { id: "barid", acronym: "BAM/Poste", nameFr: "Barid Al-Maghrib (Poste Maroc)", nameAr: "بريد المغرب", category: "public_enterprise", city: "Rabat", regionCode: "04", website: "https://www.poste.ma", description: "National postal, Amana parcel, and financial group.", aliases: ["poste maroc", "barid al maghrib", "amana", "بريد المغرب"] },
  { id: "ofppt", acronym: "OFPPT", nameFr: "Office de la Formation Professionnelle et de la Promotion du Travail", nameAr: "مكتب التكوين المهني وإنعاش الشغل", category: "public_enterprise", city: "Casablanca", regionCode: "06", website: "https://www.ofppt.ma", description: "Vocational training operator (including CMC hubs).", aliases: ["ofppt", "cmc", "ista", "التكوين المهني"] },
  { id: "anapec", acronym: "ANAPEC", nameFr: "Agence Nationale de Promotion de l'Emploi et des Compétences", nameAr: "الوكالة الوطنية لإنعاش التشغيل والكفاءات", category: "public_enterprise", city: "Casablanca", regionCode: "06", website: "https://www.anapec.org", description: "Public employment agency.", aliases: ["anapec", "emploi", "idmaj"] },
  { id: "iam", acronym: "IAM", nameFr: "Itissalat Al-Maghrib (Maroc Telecom)", nameAr: "اتصالات المغرب", category: "telecom", city: "Rabat", regionCode: "04", website: "https://www.iam.ma", ticker: "IAM", description: "Incumbent Moroccan telecom operator (fixed, fiber, mobile).", aliases: ["iam", "maroc telecom", "mt", "اتصالات المغرب"] },
  { id: "orange", acronym: "Orange", nameFr: "Orange Maroc (Médi Telecom)", nameAr: "أورنج المغرب", category: "telecom", city: "Casablanca", regionCode: "06", website: "https://www.orange.ma", description: "Mobile, fiber, and enterprise telecom operator.", aliases: ["orange", "meditel", "أورنج"] },
  { id: "inwi", acronym: "Inwi", nameFr: "Inwi (Wana Corporate)", nameAr: "إنوي", category: "telecom", city: "Casablanca", regionCode: "06", website: "https://www.inwi.ma", description: "Mobile, 4G/5G box, cloud, and fiber operator.", aliases: ["inwi", "wana", "إنوي"] },
  { id: "hps", acronym: "HPS", nameFr: "Hightech Payment Systems", nameAr: "إتش بي إس", category: "bvc_leader", city: "Casablanca", regionCode: "06", website: "https://www.hps-worldwide.com", ticker: "HPS", description: "Global electronic payment software leader (PowerCARD).", aliases: ["hps", "powercard"] },
  { id: "labelvie", acronym: "LBV", nameFr: "Label'Vie Group (Carrefour Maroc)", nameAr: "لابيل في", category: "bvc_leader", city: "Rabat", regionCode: "04", website: "https://www.labelvie.ma", ticker: "LBV", description: "Major modern retail group in Morocco.", aliases: ["labelvie", "carrefour", "atacadao"] },
  { id: "cosumar", acronym: "CSR", nameFr: "Cosumar", nameAr: "كوسومار", category: "bvc_leader", city: "Casablanca", regionCode: "06", website: "https://www.cosumar.co.ma", ticker: "CSR", description: "Sugar extraction, refining, and commercialization.", aliases: ["cosumar", "sugar"] },
  { id: "managem", acronym: "MNG", nameFr: "Managem Group", nameAr: "مناجم", category: "bvc_leader", city: "Casablanca", regionCode: "06", website: "https://www.managemgroup.com", ticker: "MNG", description: "Moroccan mining group (cobalt, silver, gold, copper).", aliases: ["managem", "mining"] },
  { id: "marsamaroc", acronym: "MSA", nameFr: "Marsa Maroc", nameAr: "مرسى ماروك", category: "bvc_leader", city: "Casablanca", regionCode: "06", website: "https://www.marsamaroc.co.ma", ticker: "MSA", description: "Port terminal operator across Moroccan maritime ports.", aliases: ["marsa maroc", "marsa", "sodep"] },
  { id: "taqa", acronym: "TQM", nameFr: "TAQA Morocco", nameAr: "طاقة المغرب", category: "bvc_leader", city: "El Jadida", regionCode: "06", website: "https://www.taqamorocco.ma", ticker: "TQM", description: "Major independent power producer (Jorf Lasfar).", aliases: ["taqa", "jlec", "jorf lasfar"] },
  // Public & Flagship Universities
  { id: "um5", acronym: "UM5", nameFr: "Université Mohammed V de Rabat", nameAr: "جامعة محمد الخامس بالرباط", category: "university", city: "Rabat", regionCode: "04", website: "https://www.um5.ac.ma", description: "Premier public research university in Rabat (EMI, ENSIAS, FS, FMP).", aliases: ["um5", "ensias", "emi", "mohammed v"] },
  { id: "uh2c", acronym: "UH2C", nameFr: "Université Hassan II de Casablanca", nameAr: "جامعة الحسن الثاني بالدار البيضاء", category: "university", city: "Casablanca", regionCode: "06", website: "https://www.univh2c.ma", description: "Public university spanning Casablanca and Mohammedia.", aliases: ["uh2c", "hassan ii", "ensam casa", "fstm"] },
  { id: "uca", acronym: "UCA", nameFr: "Université Cadi Ayyad", nameAr: "جامعة القاضي عياض", category: "university", city: "Marrakech", regionCode: "07", website: "https://www.uca.ma", description: "Leading research university in Marrakech-Safi.", aliases: ["uca", "cadi ayyad", "ensa marrakech"] },
  { id: "usmba", acronym: "USMBA", nameFr: "Université Sidi Mohamed Ben Abdellah", nameAr: "جامعة سيدي محمد بن عبد الله", category: "university", city: "Fès", regionCode: "03", website: "https://www.usmba.ac.ma", description: "Major university in Fès.", aliases: ["usmba", "fes university", "fmp fes"] },
  { id: "uae", acronym: "UAE", nameFr: "Université Abdelmalek Essaâdi", nameAr: "جامعة عبد المالك السعدي", category: "university", city: "Tétouan", regionCode: "01", website: "https://www.uae.ac.ma", description: "Northern university (Tétouan, Tanger, Al Hoceima, Larache).", aliases: ["uae", "abdelmalek essaadi", "ensa tanger"] },
  { id: "uiz", acronym: "UIZ", nameFr: "Université Ibn Zohr", nameAr: "جامعة ابن زهر", category: "university", city: "Agadir", regionCode: "09", website: "https://www.uiz.ac.ma", description: "University serving southern Morocco from Agadir to Dakhla.", aliases: ["uiz", "ibn zohr", "agadir university"] },
  { id: "uit", acronym: "UIT", nameFr: "Université Ibn Tofaïl", nameAr: "جامعة ابن طفيل", category: "university", city: "Kénitra", regionCode: "04", website: "https://www.uit.ac.ma", description: "Public university in Kénitra.", aliases: ["uit", "ibn tofail"] },
  { id: "ump", acronym: "UMP", nameFr: "Université Mohammed Premier", nameAr: "جامعة محمد الأول", category: "university", city: "Oujda", regionCode: "02", website: "https://www.ump.ma", description: "Public university of the Oriental region.", aliases: ["ump", "mohammed premier", "oujda university"] },
  { id: "umi", acronym: "UMI", nameFr: "Université Moulay Ismaïl", nameAr: "جامعة مولاي إسماعيل", category: "university", city: "Meknès", regionCode: "03", website: "https://www.umi.ac.ma", description: "Public university spanning Meknès and Errachidia.", aliases: ["umi", "moulay ismail", "ensam meknes"] },
  { id: "uh1", acronym: "UH1", nameFr: "Université Hassan Premier", nameAr: "جامعة الحسن الأول", category: "university", city: "Settat", regionCode: "06", website: "https://www.uh1.ac.ma", description: "Public university in Settat.", aliases: ["uh1", "hassan 1er", "settat"] },
  { id: "ucd", acronym: "UCD", nameFr: "Université Chouaïb Doukkali", nameAr: "جامعة شعيب الدكالي", category: "university", city: "El Jadida", regionCode: "06", website: "https://www.ucd.ac.ma", description: "Public university in El Jadida.", aliases: ["ucd", "chouaib doukkali"] },
  { id: "usms", acronym: "USMS", nameFr: "Université Sultan Moulay Slimane", nameAr: "جامعة السلطان مولاي سليمان", category: "university", city: "Béni Mellal", regionCode: "05", website: "https://www.usms.ac.ma", description: "Public university in Béni Mellal-Khénifra.", aliases: ["usms", "moulay slimane"] },
  { id: "um6p", acronym: "UM6P", nameFr: "Université Mohammed VI Polytechnique", nameAr: "جامعة محمد السادس متعددة التخصصات التقنية", category: "university", city: "Benguérir", regionCode: "07", website: "https://www.um6p.ma", description: "Applied research university (1337 School, AI, green energy).", aliases: ["um6p", "1337", "benguerir"] },
  { id: "aui", acronym: "AUI", nameFr: "Al Akhawayn University in Ifrane", nameAr: "جامعة الأخوين بإفران", category: "university", city: "Ifrane", regionCode: "03", website: "https://www.aui.ma", description: "English-language liberal arts university in Ifrane.", aliases: ["aui", "al akhawayn", "ifrane"] },
  { id: "uir", acronym: "UIR", nameFr: "Université Internationale de Rabat", nameAr: "الجامعة الدولية للرباط", category: "university", city: "Salé", regionCode: "04", website: "https://www.uir.ac.ma", description: "Semi-public research & aerospace engineering university.", aliases: ["uir", "rabat international"] },
];

export const MOROCCO_AIRPORTS: readonly AirportEntry[] = [
  { iata: "CMN", icao: "GMMN", nameFr: "Aéroport Mohammed V", nameAr: "مطار محمد الخامس الدولي", city: "Casablanca", regionCode: "06", lon: -7.58997, lat: 33.3675, kind: "international" },
  { iata: "RAK", icao: "GMMX", nameFr: "Aéroport Marrakech-Ménara", nameAr: "مطار مراكش المنارة", city: "Marrakech", regionCode: "07", lon: -8.0363, lat: 31.6069, kind: "international" },
  { iata: "TNG", icao: "GMTT", nameFr: "Aéroport Tanger-Ibn Battouta", nameAr: "مطار طنجة ابن بطوطة", city: "Tanger", regionCode: "01", lon: -5.91689, lat: 35.7269, kind: "international" },
  { iata: "FEZ", icao: "GMFF", nameFr: "Aéroport Fès-Saïss", nameAr: "مطار فاس سايس", city: "Fès", regionCode: "03", lon: -4.97796, lat: 33.9273, kind: "international" },
  { iata: "AGA", icao: "GMAD", nameFr: "Aéroport Agadir-Al Massira", nameAr: "مطار أكادير المسيرة", city: "Agadir", regionCode: "09", lon: -9.41307, lat: 30.325, kind: "international" },
  { iata: "RBA", icao: "GMME", nameFr: "Aéroport Rabat-Salé", nameAr: "مطار الرباط سلا", city: "Rabat", regionCode: "04", lon: -6.75152, lat: 34.0515, kind: "international" },
  { iata: "OUD", icao: "GMFO", nameFr: "Aéroport Oujda-Angad", nameAr: "مطار وجدة أنجاد", city: "Oujda", regionCode: "02", lon: -1.92399, lat: 34.7872, kind: "international" },
  { iata: "NDR", icao: "GMMW", nameFr: "Aéroport Nador-Al Aroui", nameAr: "مطار الناظور العروي", city: "Nador", regionCode: "02", lon: -3.0282, lat: 34.9888, kind: "international" },
  { iata: "TTU", icao: "GMTN", nameFr: "Aéroport Tétouan-Sania R'mel", nameAr: "مطار تطوان سانية الرمل", city: "Tétouan", regionCode: "01", lon: -5.32004, lat: 35.5943, kind: "international" },
  { iata: "EUN", icao: "GMML", nameFr: "Aéroport Laâyoune-Hassan Ier", nameAr: "مطار العيون الحسن الأول", city: "Laâyoune", regionCode: "11", lon: -13.2192, lat: 27.1517, kind: "international" },
  { iata: "VIL", icao: "GMMH", nameFr: "Aéroport de Dakhla", nameAr: "مطار الداخلة", city: "Dakhla", regionCode: "12", lon: -15.932, lat: 23.7183, kind: "international" },
  { iata: "ESU", icao: "GMMI", nameFr: "Aéroport Essaouira-Mogador", nameAr: "مطار الصويرة موغادور", city: "Essaouira", regionCode: "07", lon: -9.68167, lat: 31.3975, kind: "international" },
  { iata: "OZZ", icao: "GMMZ", nameFr: "Aéroport de Ouarzazate", nameAr: "مطار ورزازات", city: "Ouarzazate", regionCode: "08", lon: -6.90943, lat: 30.9391, kind: "international" },
  { iata: "ERH", icao: "GMFK", nameFr: "Aéroport Moulay Ali Chérif", nameAr: "مطار مولاي علي الشريف بالرشيدية", city: "Errachidia", regionCode: "08", lon: -4.39833, lat: 31.9475, kind: "domestic" },
  { iata: "AHU", icao: "GMTA", nameFr: "Aéroport Al Hoceima-Chérif Al Idrissi", nameAr: "مطار الحسيمة الشريف الإدريسي", city: "Al Hoceima", regionCode: "01", lon: -3.83952, lat: 35.1771, kind: "international" },
  { iata: "GLN", icao: "GMAG", nameFr: "Aéroport de Guelmim", nameAr: "مطار كلميم", city: "Guelmim", regionCode: "10", lon: -10.0505, lat: 29.0205, kind: "domestic" },
  { iata: "TTA", icao: "GMAT", nameFr: "Aéroport de Tan-Tan", nameAr: "مطار طانطان", city: "Tan-Tan", regionCode: "10", lon: -11.1613, lat: 28.4482, kind: "domestic" },
  { iata: "SMW", icao: "GMMA", nameFr: "Aéroport de Smara", nameAr: "مطار السمارة", city: "Es-Semara", regionCode: "11", lon: -11.6847, lat: 26.7318, kind: "domestic" },
  { iata: "BEM", icao: "GMMD", nameFr: "Aéroport de Béni Mellal", nameAr: "مطار بني ملال", city: "Béni Mellal", regionCode: "05", lon: -6.3158, lat: 32.4005, kind: "domestic" },
];

export const MOROCCO_PORTS: readonly PortEntry[] = [
  { unlocode: "MAPTM", nameFr: "Port Tanger Med", nameAr: "ميناء طنجة المتوسط", city: "Tanger", regionCode: "01", lon: -5.502, lat: 35.889, coast: "mediterranean", primaryRole: "Largest container hub in Africa & Mediterranean" },
  { unlocode: "MACAS", nameFr: "Port de Casablanca", nameAr: "ميناء الدار البيضاء", city: "Casablanca", regionCode: "06", lon: -7.618, lat: 33.609, coast: "atlantic", primaryRole: "Multipurpose commercial, container & passenger port" },
  { unlocode: "MAJFL", nameFr: "Port de Jorf Lasfar", nameAr: "ميناء الجرف الأصفر", city: "El Jadida", regionCode: "06", lon: -8.636, lat: 33.116, coast: "atlantic", primaryRole: "Leading mineral, phosphate & energy bulk port" },
  { unlocode: "MAAGA", nameFr: "Port d'Agadir", nameAr: "ميناء أكادير", city: "Agadir", regionCode: "09", lon: -9.635, lat: 30.421, coast: "atlantic", primaryRole: "Agri-food export, fishing & cruise hub" },
  { unlocode: "MASFI", nameFr: "Port de Safi", nameAr: "ميناء آسفي", city: "Safi", regionCode: "07", lon: -9.247, lat: 32.313, coast: "atlantic", primaryRole: "Chemical, energy & bulk port" },
  { unlocode: "MAMOH", nameFr: "Port de Mohammedia", nameAr: "ميناء المحمدية", city: "Mohammedia", regionCode: "06", lon: -7.392, lat: 33.713, coast: "atlantic", primaryRole: "Hydrocarbon & LPG terminal" },
  { unlocode: "MANDR", nameFr: "Port Nador / Beni Enzar", nameAr: "ميناء الناظور / بني أنصار", city: "Nador", regionCode: "02", lon: -2.922, lat: 35.267, coast: "mediterranean", primaryRole: "Commercial & passenger ferry hub" },
  { unlocode: "MAEUN", nameFr: "Port de Laâyoune", nameAr: "ميناء العيون", city: "Laâyoune", regionCode: "11", lon: -13.418, lat: 27.095, coast: "atlantic", primaryRole: "Phosphate, fishing & regional supply port" },
  { unlocode: "MAVIL", nameFr: "Port de Dakhla", nameAr: "ميناء الداخلة", city: "Dakhla", regionCode: "12", lon: -15.925, lat: 23.694, coast: "atlantic", primaryRole: "Fisheries & Atlantic gateway" },
  { unlocode: "MATTN", nameFr: "Port de Tan-Tan", nameAr: "ميناء طانطان", city: "Tan-Tan", regionCode: "10", lon: -11.334, lat: 28.493, coast: "atlantic", primaryRole: "Fishing & southern coast trade" },
  { unlocode: "MAKEN", nameFr: "Port de Kénitra", nameAr: "ميناء القنيطرة", city: "Kénitra", regionCode: "04", lon: -6.583, lat: 34.268, coast: "atlantic", primaryRole: "Fluvial-maritime Atlantic port" },
];

export const MOROCCO_RAIL_STATIONS: readonly RailStationEntry[] = [
  { id: "ONCF-TNG", nameFr: "Tanger Ville", nameAr: "طنجة المدينة", city: "Tanger", regionCode: "01", lon: -5.786, lat: 35.772, lgv: true },
  { id: "ONCF-KEN", nameFr: "Kénitra", nameAr: "القنيطرة", city: "Kénitra", regionCode: "04", lon: -6.578, lat: 34.254, lgv: true },
  { id: "ONCF-RBA", nameFr: "Rabat Agdal", nameAr: "الرباط أكدال", city: "Rabat", regionCode: "04", lon: -6.857, lat: 34.001, lgv: true },
  { id: "ONCF-RBV", nameFr: "Rabat Ville", nameAr: "الرباط المدينة", city: "Rabat", regionCode: "04", lon: -6.835, lat: 34.017, lgv: false },
  { id: "ONCF-CAV", nameFr: "Casa Voyageurs", nameAr: "الدار البيضاء المسافرون", city: "Casablanca", regionCode: "06", lon: -7.59, lat: 33.589, lgv: true },
  { id: "ONCF-CAP", nameFr: "Casa Port", nameAr: "الدار البيضاء الميناء", city: "Casablanca", regionCode: "06", lon: -7.612, lat: 33.6, lgv: false },
  { id: "ONCF-CMN", nameFr: "Aéroport Mohammed V", nameAr: "مطار محمد الخامس", city: "Casablanca", regionCode: "06", lon: -7.589, lat: 33.369, lgv: false },
  { id: "ONCF-MOH", nameFr: "Mohammedia", nameAr: "المحمدية", city: "Mohammedia", regionCode: "06", lon: -7.383, lat: 33.694, lgv: false },
  { id: "ONCF-MEK", nameFr: "Meknès", nameAr: "مكناس", city: "Meknès", regionCode: "03", lon: -5.533, lat: 33.896, lgv: false },
  { id: "ONCF-FES", nameFr: "Fès", nameAr: "فاس", city: "Fès", regionCode: "03", lon: -5.004, lat: 34.047, lgv: false },
  { id: "ONCF-TAZ", nameFr: "Taza", nameAr: "تازة", city: "Taza", regionCode: "03", lon: -4.013, lat: 34.234, lgv: false },
  { id: "ONCF-OUD", nameFr: "Oujda", nameAr: "وجدة", city: "Oujda", regionCode: "02", lon: -1.918, lat: 34.682, lgv: false },
  { id: "ONCF-NDR", nameFr: "Nador Ville", nameAr: "الناظور المدينة", city: "Nador", regionCode: "02", lon: -2.93, lat: 35.166, lgv: false },
  { id: "ONCF-SET", nameFr: "Settat", nameAr: "سطات", city: "Settat", regionCode: "06", lon: -7.624, lat: 32.996, lgv: false },
  { id: "ONCF-ELJ", nameFr: "El Jadida", nameAr: "الجديدة", city: "El Jadida", regionCode: "06", lon: -8.508, lat: 33.237, lgv: false },
  { id: "ONCF-BEN", nameFr: "Benguérir", nameAr: "بنجرير", city: "Benguérir", regionCode: "07", lon: -7.95, lat: 32.238, lgv: false },
  { id: "ONCF-RAK", nameFr: "Marrakech", nameAr: "مراكش", city: "Marrakech", regionCode: "07", lon: -8.019, lat: 31.63, lgv: false },
  { id: "ONCF-SFI", nameFr: "Safi", nameAr: "آسفي", city: "Safi", regionCode: "07", lon: -9.236, lat: 32.299, lgv: false },
  { id: "ONCF-KHO", nameFr: "Khouribga", nameAr: "خريبكة", city: "Khouribga", regionCode: "05", lon: -6.905, lat: 32.885, lgv: false },
];
