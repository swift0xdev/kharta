/**
 * Comprehensive ANRT (+212) Moroccan numbering-plan prefix intelligence.
 * Covers mobile operators (Maroc Telecom / IAM, Orange Maroc, Inwi),
 * regional landline codes (05xx), special/toll-free (08xx), and civic/emergency short codes.
 *
 * Important caveat: Morocco supports Mobile Number Portability (MNP) since 2007,
 * so prefix attribution always reflects the ORIGINAL ANRT allocated operator.
 */

export type TelecomOperatorId = "iam" | "orange" | "inwi" | "shared" | "unknown";

export interface TelecomOperatorInfo {
  readonly id: TelecomOperatorId;
  readonly name: string;
  readonly shortName: string;
  readonly nameAr: string;
  readonly colorHex: string;
  readonly website: string | null;
  readonly customerCare: string | null;
  readonly balanceUssd: string | null;
  readonly rechargePrefix: string | null;
}

export const MOROCCO_OPERATORS: Readonly<Record<Exclude<TelecomOperatorId, "shared" | "unknown">, TelecomOperatorInfo>> = {
  iam: {
    id: "iam",
    name: "Maroc Telecom (IAM)",
    shortName: "IAM",
    nameAr: "اتصالات المغرب",
    colorHex: "#005baa",
    website: "https://www.iam.ma",
    customerCare: "888",
    balanceUssd: "#580#",
    rechargePrefix: "#555*",
  },
  orange: {
    id: "orange",
    name: "Orange Maroc (Méditel)",
    shortName: "Orange",
    nameAr: "أورنج المغرب",
    colorHex: "#ff7900",
    website: "https://www.orange.ma",
    customerCare: "121",
    balanceUssd: "#555#",
    rechargePrefix: "*1*",
  },
  inwi: {
    id: "inwi",
    name: "Inwi (Wana Corporate)",
    shortName: "Inwi",
    nameAr: "إنوي",
    colorHex: "#7b2cbf",
    website: "https://www.inwi.ma",
    customerCare: "220",
    balanceUssd: "*120#",
    rechargePrefix: "*120*20*",
  },
};

export interface EmergencyShortCode {
  readonly code: string;
  readonly labelFr: string;
  readonly labelAr: string;
  readonly labelEn: string;
  readonly category: "emergency" | "police" | "medical" | "road" | "telecom" | "utility" | "info";
  readonly notes?: string;
}

export const MOROCCO_SHORT_CODES: readonly EmergencyShortCode[] = [
  { code: "19", labelFr: "Police Secours (zone urbaine)", labelAr: "الشرطة (المجال الحضري)", labelEn: "Urban Police", category: "police" },
  { code: "177", labelFr: "Gendarmerie Royale (hors urbain)", labelAr: "الدرك الملكي", labelEn: "Royal Gendarmerie (rural/highways)", category: "police" },
  { code: "15", labelFr: "Protection Civile / Pompiers / Ambulance", labelAr: "الوقاية المدنية / الإسعاف", labelEn: "Fire & Rescue / Ambulance", category: "emergency" },
  { code: "150", labelFr: "SAMU / Urgences Médicales", labelAr: "الإسعاف الطبي المستعجل", labelEn: "Emergency Medical Services", category: "medical" },
  { code: "112", labelFr: "Numéro d'urgence universel GSM", labelAr: "رقم الطوارئ الدولي", labelEn: "International GSM Emergency", category: "emergency" },
  { code: "141", labelFr: "Urgences Médicales (alternatif)", labelAr: "طوارئ طبية", labelEn: "Medical Assistance", category: "medical" },
  { code: "160", labelFr: "Renseignements téléphoniques", labelAr: "الاستعلامات الهاتفية", labelEn: "Directory Enquiries", category: "info" },
  { code: "17", labelFr: "Service d'urgence / secours", labelAr: "خدمة النجدة", labelEn: "Emergency Line", category: "emergency" },
  { code: "5050", labelFr: "Autoroutes du Maroc (ADM Trafic)", labelAr: "الطرق السيارة للمغرب", labelEn: "ADM Highway Assistance", category: "road" },
  { code: "888", labelFr: "Service Client Maroc Telecom", labelAr: "خدمة زبناء اتصالات المغرب", labelEn: "Maroc Telecom Customer Care", category: "telecom" },
  { code: "121", labelFr: "Service Client Orange Maroc", labelAr: "خدمة زبناء أورنج", labelEn: "Orange Maroc Customer Care", category: "telecom" },
  { code: "220", labelFr: "Service Client Inwi", labelAr: "خدمة زبناء إنوي", labelEn: "Inwi Customer Care", category: "telecom" },
  { code: "0801000180", labelFr: "Centre Anti-Poison Maroc (CAPM)", labelAr: "مركز محاربة التسمم", labelEn: "Morocco Poison Control Center", category: "medical" },
  { code: "2255", labelFr: "ONCF Service Client", labelAr: "المكتب الوطني للسكك الحديدية", labelEn: "ONCF Rail Customer Service", category: "road" },
  { code: "0802007777", labelFr: "ONEE Branche Électricité", labelAr: "المكتب الوطني للكهرباء", labelEn: "National Electricity Hotline", category: "utility" },
  { code: "0801002222", labelFr: "ONEE Branche Eau", labelAr: "المكتب الوطني للماء", labelEn: "National Water Hotline", category: "utility" },
];

/**
 * ANRT 3-digit mobile prefix allocation blocks (leading digits after +212 / 0).
 * Verified from public ANRT Plan National de Numérotation allocation ranges.
 */
const MOBILE_PREFIX_3: Readonly<Record<string, Exclude<TelecomOperatorId, "shared" | "unknown">>> = {
  // 060x -> Inwi
  "600": "inwi", "601": "inwi", "602": "inwi", "603": "inwi", "604": "inwi",
  "605": "inwi", "606": "inwi", "607": "inwi", "608": "inwi", "609": "inwi",
  // 061x -> IAM (610-611, 613, 615-616, 618), Orange (612, 614, 617, 619)
  "610": "iam", "611": "iam", "612": "orange", "613": "iam", "614": "orange",
  "615": "iam", "616": "iam", "617": "orange", "618": "iam", "619": "orange",
  // 062x -> Orange (620-621, 625), IAM (622-624, 628), Inwi (626-627, 629)
  "620": "orange", "621": "orange", "622": "iam", "623": "iam", "624": "iam",
  "625": "orange", "626": "inwi", "627": "inwi", "628": "iam", "629": "inwi",
  // 063x -> Inwi (630, 633, 636-639), Orange (631-632), IAM (634-635)
  "630": "inwi", "631": "orange", "632": "orange", "633": "inwi", "634": "iam",
  "635": "iam", "636": "inwi", "637": "inwi", "638": "inwi", "639": "inwi",
  // 064x -> Inwi (640, 646-649), IAM (641-643), Orange (644-645)
  "640": "inwi", "641": "iam", "642": "iam", "643": "iam", "644": "orange",
  "645": "orange", "646": "inwi", "647": "inwi", "648": "inwi", "649": "inwi",
  // 065x -> IAM (650-655, 658-659), Orange (656-657)
  "650": "iam", "651": "iam", "652": "iam", "653": "iam", "654": "iam",
  "655": "iam", "656": "orange", "657": "orange", "658": "iam", "659": "iam",
  // 066x -> IAM (661-662, 666-668), Orange (660, 663-665, 669)
  "660": "orange", "661": "iam", "662": "iam", "663": "orange", "664": "orange",
  "665": "orange", "666": "iam", "667": "iam", "668": "iam", "669": "orange",
  // 067x -> IAM (670-673, 676-678), Orange (674-675, 679)
  "670": "iam", "671": "iam", "672": "iam", "673": "iam", "674": "orange",
  "675": "orange", "676": "iam", "677": "iam", "678": "iam", "679": "orange",
  // 068x -> IAM (680-682, 687-689), Orange (684), Inwi (683, 685-686)
  "680": "iam", "681": "iam", "682": "iam", "683": "inwi", "684": "orange",
  "685": "inwi", "686": "inwi", "687": "iam", "688": "iam", "689": "iam",
  // 069x -> Inwi (690-691, 693-695), Orange (696-699), IAM (692)
  "690": "inwi", "691": "inwi", "692": "iam", "693": "inwi", "694": "inwi",
  "695": "inwi", "696": "orange", "697": "orange", "698": "orange", "699": "orange",
  // 070x -> Inwi (700-709, expanded IAM 701/706/707/708 -> Orange/IAM)
  "700": "inwi", "701": "inwi", "702": "inwi", "703": "inwi", "704": "inwi",
  "705": "inwi", "706": "iam", "707": "iam", "708": "orange", "709": "inwi",
  // 071x -> Inwi (710-715), IAM (716-717), Orange (718-719)
  "710": "inwi", "711": "inwi", "712": "inwi", "713": "inwi", "714": "inwi",
  "715": "inwi", "716": "iam", "717": "iam", "718": "orange", "719": "orange",
  // 072x -> IAM/Inwi/Orange expansion blocks
  "720": "orange", "721": "orange", "722": "orange", "723": "inwi", "724": "inwi",
  "725": "inwi", "726": "iam", "727": "iam", "728": "orange", "729": "inwi",
  // 076x -> IAM
  "760": "iam", "761": "iam", "762": "iam", "763": "iam", "764": "iam",
  "765": "iam", "766": "iam", "767": "iam", "768": "iam", "769": "iam",
  // 077x -> Orange (770-775), Inwi (776-779)
  "770": "orange", "771": "orange", "772": "orange", "773": "orange", "774": "orange",
  "775": "orange", "776": "inwi", "777": "inwi", "778": "inwi", "779": "inwi",
  // 078x -> Orange
  "780": "orange", "781": "orange", "782": "orange", "783": "orange", "784": "orange",
  "785": "orange", "786": "orange", "787": "orange", "788": "orange", "789": "orange",
};

interface LandlinePrefixEntry {
  readonly prefix: string;
  readonly city: string;
  readonly regionCode: string;
  readonly operator: TelecomOperatorId;
  readonly service: "PSTN" | "Fixed-Wireless / VoIP" | "Business Trunk";
}

const LANDLINE_PREFIXES: readonly LandlinePrefixEntry[] = [
  { prefix: "520", city: "Casablanca (Metro)", regionCode: "06", operator: "orange", service: "Fixed-Wireless / VoIP" },
  { prefix: "521", city: "Casablanca (Metro)", regionCode: "06", operator: "iam", service: "Fixed-Wireless / VoIP" },
  { prefix: "522", city: "Casablanca / Grand Casablanca", regionCode: "06", operator: "iam", service: "PSTN" },
  { prefix: "523", city: "El Jadida / Settat / Mohammedia / Berrechid", regionCode: "06", operator: "iam", service: "PSTN" },
  { prefix: "524", city: "Marrakech / Safi / Essaouira / El Kelâa", regionCode: "07", operator: "iam", service: "PSTN" },
  { prefix: "525", city: "Marrakech / South-Central", regionCode: "07", operator: "orange", service: "Fixed-Wireless / VoIP" },
  { prefix: "526", city: "National Fixed-Wireless (Inwi)", regionCode: "00", operator: "inwi", service: "Fixed-Wireless / VoIP" },
  { prefix: "527", city: "National Fixed-Wireless (Inwi)", regionCode: "00", operator: "inwi", service: "Fixed-Wireless / VoIP" },
  { prefix: "528", city: "Agadir / Souss / Guelmim / Laâyoune / Dakhla", regionCode: "09", operator: "iam", service: "PSTN" },
  { prefix: "529", city: "Casablanca (Inwi Enterprise / Box)", regionCode: "06", operator: "inwi", service: "Fixed-Wireless / VoIP" },
  { prefix: "530", city: "Rabat / Salé / National (Orange)", regionCode: "04", operator: "orange", service: "Fixed-Wireless / VoIP" },
  { prefix: "531", city: "Tanger / North (Orange)", regionCode: "01", operator: "orange", service: "Fixed-Wireless / VoIP" },
  { prefix: "532", city: "Fès / Oriental (Orange)", regionCode: "03", operator: "orange", service: "Fixed-Wireless / VoIP" },
  { prefix: "533", city: "National Fixed-Wireless (Inwi)", regionCode: "00", operator: "inwi", service: "Fixed-Wireless / VoIP" },
  { prefix: "534", city: "National Fixed-Wireless (IAM)", regionCode: "00", operator: "iam", service: "Fixed-Wireless / VoIP" },
  { prefix: "535", city: "Fès / Meknès / Taza / Errachidia / Ifrane", regionCode: "03", operator: "iam", service: "PSTN" },
  { prefix: "536", city: "Oujda / Nador / Berkane / Oriental", regionCode: "02", operator: "iam", service: "PSTN" },
  { prefix: "537", city: "Rabat / Salé / Témara / Kénitra / Khémisset", regionCode: "04", operator: "iam", service: "PSTN" },
  { prefix: "538", city: "Rabat / Casablanca (Inwi VoIP)", regionCode: "04", operator: "inwi", service: "Fixed-Wireless / VoIP" },
  { prefix: "539", city: "Tanger / Tétouan / Al Hoceima / Larache", regionCode: "01", operator: "iam", service: "PSTN" },
];

const LANDLINE_SUB4: Readonly<Record<string, string>> = {
  "5220": "Casablanca Center",
  "5222": "Casablanca Anfa / Maârif",
  "5223": "Casablanca Aïn Sebaâ / Hay Mohammadi",
  "5224": "Casablanca Centre-Ville",
  "5225": "Casablanca Sidi Bernoussi / Roches Noires",
  "5226": "Casablanca Hay Hassani",
  "5227": "Casablanca Mers Sultan",
  "5228": "Casablanca Ben M'sick",
  "5229": "Casablanca Aïn Chock / Sidi Maârouf",
  "5232": "Mohammedia / Benslimane",
  "5233": "El Jadida / Azemmour",
  "5234": "Settat / Khouribga",
  "5235": "Berrechid",
  "5237": "Settat / Ben Ahmed",
  "5242": "Marrakech",
  "5243": "Marrakech Guéliz",
  "5244": "Marrakech Médina / Hivernage",
  "5246": "Safi",
  "5247": "Essaouira",
  "5248": "Ouarzazate / Errachidia",
  "5282": "Agadir / Inezgane",
  "5283": "Agadir / Aït Melloul",
  "5285": "Taroudant",
  "5286": "Tiznit",
  "5287": "Guelmim / Tan-Tan",
  "5288": "Laâyoune / Boujdour",
  "5289": "Dakhla / Oued Ed-Dahab",
  "5352": "Taza",
  "5353": "Ifrane / Azrou",
  "5354": "Meknès Hamria",
  "5355": "Meknès",
  "5356": "Fès",
  "5357": "Errachidia / Midelt",
  "5359": "Fès Ville Nouvelle",
  "5363": "Nador",
  "5365": "Oujda",
  "5366": "Berkane / Taourirt",
  "5367": "Oujda / Guercif",
  "5372": "Rabat Centre",
  "5373": "Kénitra",
  "5375": "Khémisset / Tiflet",
  "5376": "Rabat Agdal / Hay Riad",
  "5377": "Rabat Hassan / Souissi",
  "5378": "Salé / Témara",
  "5393": "Tanger",
  "5395": "Larache / Ksar El Kebir",
  "5397": "Tétouan",
  "5398": "Chefchaouen / Al Hoceima",
  "5399": "Al Hoceima / Tanger Med",
};

export interface DetailedPhoneIntel {
  readonly valid: boolean;
  readonly kind: "mobile" | "landline" | "toll_free" | "special_rate" | "short_code" | "unknown";
  readonly e164: string | null;
  readonly national: string | null;
  readonly whatsappUrl: string | null;
  readonly telUrl: string | null;
  readonly prefix: string | null;
  readonly operator: TelecomOperatorInfo | null;
  readonly operatorLabel: string;
  readonly areaHint: string | null;
  readonly regionCode: string | null;
  readonly serviceType: string | null;
  readonly billingHint: string | null;
  readonly portabilityNote: string | null;
  readonly shortCodeInfo: EmergencyShortCode | null;
}

const AR_DIGITS = /[٠-٩۰-۹]/g;
function toAsciiDigits(s: string): string {
  return s.replace(AR_DIGITS, (ch) => {
    const cp = ch.codePointAt(0)!;
    return String(cp >= 0x06f0 ? cp - 0x06f0 : cp - 0x0660);
  });
}

/** Resolve any Moroccan phone number (+212, 06, 07, 05, 08, emergency/short code) into rich operator & area intel. */
export function resolvePhoneDetailed(input: string): DetailedPhoneIntel {
  const digits = toAsciiDigits(input).replace(/\D/g, "");
  const empty = (shortCodeInfo: EmergencyShortCode | null = null): DetailedPhoneIntel => ({
    valid: Boolean(shortCodeInfo),
    kind: shortCodeInfo ? "short_code" : "unknown",
    e164: null,
    national: shortCodeInfo?.code ?? null,
    whatsappUrl: null,
    telUrl: shortCodeInfo ? `tel:${shortCodeInfo.code}` : null,
    prefix: null,
    operator: null,
    operatorLabel: shortCodeInfo ? shortCodeInfo.labelFr : "Unknown",
    areaHint: null,
    regionCode: null,
    serviceType: shortCodeInfo?.category ?? null,
    billingHint: shortCodeInfo?.category === "emergency" || shortCodeInfo?.category === "police" || shortCodeInfo?.category === "medical" ? "Free emergency number" : null,
    portabilityNote: null,
    shortCodeInfo,
  });

  if (!digits) return empty();

  // Check Moroccan emergency / civic short codes first
  const shortHit = MOROCCO_SHORT_CODES.find((s) => s.code === digits);
  if (shortHit) return empty(shortHit);

  // Normalize to 9-digit NSN (national significant number)
  let nsn = "";
  if (digits.startsWith("00212") && digits.length === 14) nsn = digits.slice(5);
  else if (digits.startsWith("212") && digits.length === 12) nsn = digits.slice(3);
  else if (digits.startsWith("0") && digits.length === 10) nsn = digits.slice(1);
  else if (digits.length === 9 && /^[5678]/.test(digits)) nsn = digits;
  else return empty();

  const national = `0${nsn[0]}${nsn.slice(1, 3)} ${nsn.slice(3, 5)} ${nsn.slice(5, 7)} ${nsn.slice(7, 9)}`;
  const e164 = `+212${nsn}`;
  const p3 = nsn.slice(0, 3);
  const p4 = nsn.slice(0, 4);

  // Special / Toll-free (08xx)
  if (nsn.startsWith("8")) {
    const isTollFree = p3 === "800";
    const isLowCost = p3 === "801" || p3 === "802";
    const billing = isTollFree
      ? "Toll-free (Numéro Vert — free to caller)"
      : isLowCost
        ? "Shared / local cost (Numéro Éco)"
        : "Premium / value-added rate (089x)";
    return {
      valid: true,
      kind: isTollFree ? "toll_free" : "special_rate",
      e164,
      national,
      whatsappUrl: null,
      telUrl: `tel:${e164}`,
      prefix: `0${p3}`,
      operator: null,
      operatorLabel: isTollFree ? "ANRT Toll-Free (0800)" : `ANRT Special (${`0${p3}`})`,
      areaHint: "National",
      regionCode: null,
      serviceType: isTollFree ? "Numéro Vert" : "Special Service",
      billingHint: billing,
      portabilityNote: null,
      shortCodeInfo: null,
    };
  }

  // Mobile (06xx / 07xx)
  if (nsn.startsWith("6") || nsn.startsWith("7")) {
    const opId = MOBILE_PREFIX_3[p3];
    const op = opId ? MOROCCO_OPERATORS[opId] : null;
    return {
      valid: true,
      kind: "mobile",
      e164,
      national,
      whatsappUrl: `https://wa.me/212${nsn}`,
      telUrl: `tel:${e164}`,
      prefix: `0${p3}`,
      operator: op,
      operatorLabel: op ? op.name : `Unlisted ANRT Mobile Block (0${p3})`,
      areaHint: "Morocco (National Mobile)",
      regionCode: null,
      serviceType: "GSM / 4G / 5G Mobile",
      billingHint: "Standard mobile tariff",
      portabilityNote: "Original ANRT prefix allocation; subscriber may have ported number via MNP.",
      shortCodeInfo: null,
    };
  }

  // Landline / VoIP (05xx)
  if (nsn.startsWith("5")) {
    const entry = LANDLINE_PREFIXES.find((l) => l.prefix === p3);
    const subArea = LANDLINE_SUB4[p4] ?? entry?.city ?? "Morocco Landline";
    const op = entry && entry.operator !== "shared" && entry.operator !== "unknown"
      ? MOROCCO_OPERATORS[entry.operator]
      : null;
    return {
      valid: true,
      kind: "landline",
      e164,
      national,
      whatsappUrl: null,
      telUrl: `tel:${e164}`,
      prefix: `0${p4}`,
      operator: op,
      operatorLabel: op ? op.name : "Fixed-Line Operator",
      areaHint: subArea,
      regionCode: entry && entry.regionCode !== "00" ? entry.regionCode : null,
      serviceType: entry?.service ?? "PSTN / Fixed",
      billingHint: "Standard fixed-line tariff",
      portabilityNote: "Geographic area code reflects original allocation; fixed/VoIP lines may be relocated.",
      shortCodeInfo: null,
    };
  }

  return empty();
}
