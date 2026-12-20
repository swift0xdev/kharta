/**
 * Major Moroccan government ministries, diplomatic missions in Rabat,
 * and UNESCO World Heritage / national cultural landmarks for offline search.
 */

export interface MinistryEntry {
  readonly id: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly shortName: string;
  readonly city: string;
  readonly website: string;
  readonly domain: string;
}

export interface DiplomaticMissionEntry {
  readonly country: string;
  readonly countryAr: string;
  readonly city: string;
  readonly missionType: "embassy" | "consulate";
  readonly phoneHint: string | null;
  readonly website: string | null;
}

export interface HeritageSiteEntry {
  readonly id: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly city: string;
  readonly regionCode: string;
  readonly unescoYear: number | null;
  readonly category: "medina" | "archaeological" | "landmark" | "natural";
  readonly lon: number;
  readonly lat: number;
  readonly description: string;
}

export const MOROCCO_MINISTRIES: readonly MinistryEntry[] = [
  { id: "m-interior", nameFr: "Ministère de l'Intérieur", nameAr: "وزارة الداخلية", shortName: "Intérieur", city: "Rabat", website: "https://www.interieur.gov.ma", domain: "Territorial administration, security, local authorities" },
  { id: "m-foreign", nameFr: "Ministère des Affaires Étrangères, de la Coopération Africaine et des MRE", nameAr: "وزارة الشؤون الخارجية والتعاون الإفريقي والمغاربة المقيمين بالخارج", shortName: "MAE", city: "Rabat", website: "https://www.diplomatie.ma", domain: "Foreign policy, consular affairs, e-Visa, MRE" },
  { id: "m-economy", nameFr: "Ministère de l'Économie et des Finances", nameAr: "وزارة الاقتصاد والمالية", shortName: "MEF", city: "Rabat", website: "https://www.finances.gov.ma", domain: "Budget, DGI, TGR, Customs (ADII), public finance" },
  { id: "m-justice", nameFr: "Ministère de la Justice", nameAr: "وزارة العدل", shortName: "Justice", city: "Rabat", website: "https://www.justice.gov.ma", domain: "Courts, Mahakim, judicial records, legislation" },
  { id: "m-digital", nameFr: "Ministère de la Transition Numérique et de la Réforme de l'Administration", nameAr: "وزارة الانتقال الرقمي وإصلاح الإدارة", shortName: "MTNRA", city: "Rabat", website: "https://www.mmsp.gov.ma", domain: "Digital Morocco 2030, Idarati, public admin reform" },
  { id: "m-industry", nameFr: "Ministère de l'Industrie et du Commerce", nameAr: "وزارة الصناعة والتجارة", shortName: "MIC", city: "Rabat", website: "https://www.mcinet.gov.ma", domain: "Industrial acceleration, trade, automotive, aerospace" },
  { id: "m-energy", nameFr: "Ministère de la Transition Énergétique et du Développement Durable", nameAr: "وزارة الانتقال الطاقي والتنمية المستدامة", shortName: "MTEDD", city: "Rabat", website: "https://www.mem.gov.ma", domain: "Renewables, solar, green hydrogen, environment" },
  { id: "m-equipment", nameFr: "Ministère de l'Équipement et de l'Eau", nameAr: "وزارة التجهيز والماء", shortName: "MEE", city: "Rabat", website: "https://www.equipement.gov.ma", domain: "Roads, ports, dams, water infrastructure" },
  { id: "m-transport", nameFr: "Ministère du Transport et de la Logistique", nameAr: "وزارة النقل واللوجستيك", shortName: "MTL", city: "Rabat", website: "https://www.transport.gov.ma", domain: "Aviation, rail, maritime, NARSA road safety" },
  { id: "m-health", nameFr: "Ministère de la Santé et de la Protection Sociale", nameAr: "وزارة الصحة والحماية الاجتماعية", shortName: "Santé", city: "Rabat", website: "https://www.sante.gov.ma", domain: "Public hospitals, CHUs, health coverage" },
  { id: "m-education", nameFr: "Ministère de l'Éducation Nationale, du Préscolaire et des Sports", nameAr: "وزارة التربية الوطنية والتعليم الأولي والرياضة", shortName: "MEN", city: "Rabat", website: "https://www.men.gov.ma", domain: "Primary/secondary schools, Massar, Baccalauréat" },
  { id: "m-higher-ed", nameFr: "Ministère de l'Enseignement Supérieur, de la Recherche Scientifique et de l'Innovation", nameAr: "وزارة التعليم العالي والبحث العلمي والابتكار", shortName: "MESRSI", city: "Rabat", website: "https://www.enssup.gov.ma", domain: "Public universities, research, Minhaty" },
  { id: "m-agriculture", nameFr: "Ministère de l'Agriculture, de la Pêche Maritime, du Développement Rural et des Eaux et Forêts", nameAr: "وزارة الفلاحة والصيد البحري والتنمية القروية والمياه والغابات", shortName: "MAPMDREF", city: "Rabat", website: "https://www.agriculture.gov.ma", domain: "Generation Green, fisheries, food security" },
  { id: "m-tourism", nameFr: "Ministère du Tourisme, de l'Artisanat et de l'Économie Sociale et Solidaire", nameAr: "وزارة السياحة والصناعة التقليدية والاقتصاد الاجتماعي", shortName: "MTAESS", city: "Rabat", website: "https://www.mtaess.gov.ma", domain: "Tourism strategy, artisans, cooperatives" },
  { id: "m-habous", nameFr: "Ministère des Habous et des Affaires Islamiques", nameAr: "وزارة الأوقاف والشؤون الإسلامية", shortName: "Habous", city: "Rabat", website: "https://www.habous.gov.ma", domain: "Official Hijri lunar sightings, religious affairs, mosques" },
  { id: "m-housing", nameFr: "Ministère de l'Aménagement du Territoire National, de l'Urbanisme, de l'Habitat et de la Politique de la Ville", nameAr: "وزارة إعداد التراب الوطني والتعمير والإسكان", shortName: "MATNUHPV", city: "Rabat", website: "https://www.mhpv.gov.ma", domain: "Urban planning, housing programs, regional development" },
];

export const MOROCCO_DIPLOMATIC_MISSIONS: readonly DiplomaticMissionEntry[] = [
  { country: "France", countryAr: "فرنسا", city: "Rabat", missionType: "embassy", phoneHint: "+212 537 68 97 00", website: "https://ma.ambafrance.org" },
  { country: "Spain", countryAr: "إسبانيا", city: "Rabat", missionType: "embassy", phoneHint: "+212 537 63 39 00", website: "https://www.exteriores.gob.es/Embajadas/rabat" },
  { country: "United States", countryAr: "الولايات المتحدة", city: "Rabat", missionType: "embassy", phoneHint: "+212 537 63 72 00", website: "https://ma.usembassy.gov" },
  { country: "United Kingdom", countryAr: "المملكة المتحدة", city: "Rabat", missionType: "embassy", phoneHint: "+212 537 63 33 33", website: "https://www.gov.uk/world/morocco" },
  { country: "Germany", countryAr: "ألمانيا", city: "Rabat", missionType: "embassy", phoneHint: "+212 537 21 86 00", website: "https://rabat.diplo.de" },
  { country: "Italy", countryAr: "إيطاليا", city: "Rabat", missionType: "embassy", phoneHint: "+212 537 21 97 30", website: "https://ambrabat.esteri.it" },
  { country: "Canada", countryAr: "كندا", city: "Rabat", missionType: "embassy", phoneHint: "+212 537 54 49 49", website: "https://www.international.gc.ca/country-pays/morocco-maroc" },
  { country: "Belgium", countryAr: "بلجيكا", city: "Rabat", missionType: "embassy", phoneHint: "+212 537 26 80 60", website: "https://morocco.diplomatie.belgium.be" },
  { country: "Netherlands", countryAr: "هولندا", city: "Rabat", missionType: "embassy", phoneHint: "+212 537 21 96 00", website: "https://www.netherlandsworldwide.nl" },
  { country: "Portugal", countryAr: "البرتغال", city: "Rabat", missionType: "embassy", phoneHint: "+212 537 75 64 46", website: null },
  { country: "Switzerland", countryAr: "سويسرا", city: "Rabat", missionType: "embassy", phoneHint: "+212 537 26 80 40", website: "https://www.eda.admin.ch/rabat" },
  { country: "United Arab Emirates", countryAr: "الإمارات العربية المتحدة", city: "Rabat", missionType: "embassy", phoneHint: "+212 537 57 73 00", website: null },
  { country: "Saudi Arabia", countryAr: "المملكة العربية السعودية", city: "Rabat", missionType: "embassy", phoneHint: "+212 537 63 30 00", website: null },
  { country: "Japan", countryAr: "اليابان", city: "Rabat", missionType: "embassy", phoneHint: "+212 537 63 17 82", website: "https://www.ma.emb-japan.go.jp" },
  { country: "China", countryAr: "الصين", city: "Rabat", missionType: "embassy", phoneHint: "+212 537 75 40 56", website: null },
  { country: "Senegal", countryAr: "السنغال", city: "Rabat", missionType: "embassy", phoneHint: null, website: null },
];

export const MOROCCO_HERITAGE_SITES: readonly HeritageSiteEntry[] = [
  { id: "fes-medina", nameFr: "Médina de Fès (Fès El Bali)", nameAr: "مدينة فاس القديمة", city: "Fès", regionCode: "03", unescoYear: 1981, category: "medina", lon: -4.9733, lat: 34.0648, description: "Largest car-free historic urban medina and home to University of al-Qarawiyyin (859 CE)." },
  { id: "marrakech-medina", nameFr: "Médina de Marrakech & Jemaa el-Fna", nameAr: "مدينة مراكش العتيقة وساحة جامع الفنا", city: "Marrakech", regionCode: "07", unescoYear: 1985, category: "medina", lon: -7.9891, lat: 31.6258, description: "Historic Almoravid/Almohad capital with Koutoubia Mosque and Jemaa el-Fna square." },
  { id: "ait-benhaddou", nameFr: "Ksar d'Aït-Ben-Haddou", nameAr: "قصر آيت بن حدو", city: "Ouarzazate", regionCode: "08", unescoYear: 1987, category: "medina", lon: -7.1319, lat: 31.047, description: "Iconic earthen clay fortified village along the former trans-Saharan caravan route." },
  { id: "meknes-historic", nameFr: "Ville Historique de Meknès", nameAr: "المدينة التاريخية لمكناس", city: "Meknès", regionCode: "03", unescoYear: 1996, category: "medina", lon: -5.5547, lat: 33.8926, description: "Imperial city founded by Sultan Moulay Ismail featuring Bab Mansour." },
  { id: "volubilis", nameFr: "Site Archéologique de Volubilis (Walili)", nameAr: "الموقع الأثري وليلي", city: "Meknès", regionCode: "03", unescoYear: 1997, category: "archaeological", lon: -5.5547, lat: 34.0728, description: "Best-preserved Roman/Mauretanian ruins in Morocco with intact mosaics." },
  { id: "tetouan-medina", nameFr: "Médina de Tétouan", nameAr: "مدينة تطوان العتيقة", city: "Tétouan", regionCode: "01", unescoYear: 1997, category: "medina", lon: -5.3627, lat: 35.5714, description: "Andalusian-Moroccan medina bridging the Rif Mountains and the Mediterranean." },
  { id: "essaouira-medina", nameFr: "Médina d'Essaouira (Mogador)", nameAr: "مدينة الصويرة العتيقة", city: "Essaouira", regionCode: "07", unescoYear: 2001, category: "medina", lon: -9.77, lat: 31.5125, description: "18th-century fortified Atlantic seaport with iconic Skala ramparts." },
  { id: "mazagan", nameFr: "Cité Portugaise de Mazagan (El Jadida)", nameAr: "الحي البرتغالي مازاغان", city: "El Jadida", regionCode: "06", unescoYear: 2004, category: "medina", lon: -8.5023, lat: 33.2564, description: "Renaissance fortified town with the historic vaulted underground cistern." },
  { id: "rabat-unesco", nameFr: "Rabat, Capitale Moderne et Ville Historique", nameAr: "الرباط العاصمة الحديثة والمدينة التاريخية", city: "Rabat", regionCode: "04", unescoYear: 2012, category: "medina", lon: -6.8219, lat: 34.0242, description: "Hassan Tower, Kasbah of the Udayas, Chellah, and early 20th-century boulevard heritage." },
  { id: "hassan-ii", nameFr: "Mosquée Hassan II", nameAr: "مسجد الحسن الثاني", city: "Casablanca", regionCode: "06", unescoYear: null, category: "landmark", lon: -7.6327, lat: 33.6085, description: "Iconic Atlantic-front mosque with a 210 m minaret, completed in 1993." },
  { id: "chefchaouen-blue", nameFr: "Médina Bleue de Chefchaouen", nameAr: "المدينة الزرقاء شفشاون", city: "Chefchaouen", regionCode: "01", unescoYear: null, category: "landmark", lon: -5.2636, lat: 35.1688, description: "Rif mountain town famed for its blue-washed historic alleys." },
  { id: "toubkal", nameFr: "Parc National de Toubkal (Jbel Toubkal 4,167 m)", nameAr: "المنتزه الوطني توبقال", city: "El Haouz", regionCode: "07", unescoYear: null, category: "natural", lon: -7.9167, lat: 31.0592, description: "Highest peak in North Africa and the Arab world (4,167 m)." },
  { id: "merzouga", nameFr: "Erg Chebbi / Merzouga", nameAr: "عرق الشبي / مرزوقة", city: "Errachidia", regionCode: "08", unescoYear: null, category: "natural", lon: -3.9708, lat: 31.0992, description: "Iconic Saharan sand dunes of the Tafilalet desert." },
  { id: "dakhla-lagoon", nameFr: "Lagune de Dakhla", nameAr: "بحيرة الداخلة", city: "Dakhla", regionCode: "12", unescoYear: null, category: "natural", lon: -15.9, lat: 23.85, description: "World-renowned Atlantic lagoon, migratory bird refuge, and wind/kitesurf destination." },
];

export function findMinistries(query: string): MinistryEntry[] {
  const raw = query.trim();
  const q = raw.toLowerCase();
  if (!q) return [];
  return MOROCCO_MINISTRIES.filter(
    (m) =>
      m.id === q ||
      m.shortName.toLowerCase().includes(q) ||
      m.nameFr.toLowerCase().includes(q) ||
      m.nameAr.includes(raw) ||
      m.city.toLowerCase().includes(q) ||
      m.domain.toLowerCase().includes(q)
  );
}

export function findHeritageSites(query: string): HeritageSiteEntry[] {
  const raw = query.trim();
  const q = raw.toLowerCase();
  if (!q) return [];
  return MOROCCO_HERITAGE_SITES.filter(
    (s) =>
      s.id === q ||
      s.nameFr.toLowerCase().includes(q) ||
      s.nameAr.includes(raw) ||
      s.city.toLowerCase().includes(q) ||
      (q === "unesco" && s.unescoYear !== null)
  );
}

export function findEmbassies(query: string): DiplomaticMissionEntry[] {
  const raw = query.trim();
  const q = raw.toLowerCase();
  if (!q) return [];
  return MOROCCO_DIPLOMATIC_MISSIONS.filter(
    (d) =>
      d.country.toLowerCase().includes(q) ||
      d.countryAr.includes(raw) ||
      (q === "embassy" || q === "ambassade")
  );
}
