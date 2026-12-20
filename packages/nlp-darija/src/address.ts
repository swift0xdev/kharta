import {
  MOROCCO_CITY_LEXICON,
  STREET_TYPE_LABELS,
  type CityLexiconEntry,
} from "./lexicon.js";
import { normalizeArabic, normalizeLatin } from "./translit.js";

export interface ParsedMoroccanAddress {
  readonly raw: string;
  readonly apartment: string | null;
  readonly floor: string | null;
  readonly building: string | null;
  readonly residence: string | null;
  readonly streetType: string | null;
  readonly street: string | null;
  readonly neighbourhood: string | null;
  readonly landmark: string | null;
  readonly city: string | null;
  readonly cityAr: string | null;
  readonly communeCode: string | null;
  readonly regionCode: string | null;
  readonly postcode: string | null;
  readonly phone: string | null;
  readonly canonical: string;
  readonly confidence: number;
  readonly warnings: readonly string[];
}

const PHONE_RE = /(?:\+212|00212|0)[\s.-]*([567])(?:[\s.-]*\d){8}\b/;
const POSTCODE_RE = /\b([1-9]\d{4})\b/;
const APT_RE = /(?:^|[\s,;])(?:appt|apt|appartement|appart|cha9a|شقة|رقم الشقة|porte|n°?\s*porte)\s*[:.#°-]?\s*([A-Za-z0-9]+)/i;
const FLOOR_RE = /(?:^|[\s,;])(?:etage|étage|etg|tabe9|طابق|الطابق)\s*[:.#°-]?\s*(rdc|rez[\s-]de[\s-]chauss[ée]e|sous[\s-]sol|\d+)/i;
const FLOOR_ORDINAL_RE = /\b(\d{1,2})\s*(?:er|eme|ème|e)\s*(?:etage|étage|etg)\b/i;
const BUILDING_RE = /(?:^|[\s,;])(?:imm|immeuble|im|bat|bâtiment|batiment|bloc|3imara|عمارة|العمارة|مبنى)\s*[:.#°-]?\s*([A-Za-z0-9-]+)\b/i;
const RESIDENCE_RE = /(?:^|[\s,;])(?:res|rés|residence|résidence|إقامة|اقامة)\s+([A-Za-zÀ-ÿ\u0600-\u06FF0-9'\s-]{2,28}?)(?=[,;|\n]|(?:imm|appt|apt|etage|étage|hay|bd|av|rue|n°|$))/i;
const LOT_RE = /(?:^|[\s,;])(?:lot|lotissement|تجزئة)\s*[:.#°-]?\s*([A-Za-zÀ-ÿ\u0600-\u06FF0-9'\s-]{1,24}?)(?=[,;|\n]|(?:imm|appt|apt|etage|étage|hay|bd|av|rue|$))/i;
const HAY_RE = /(?:^|[\s,;])(?:hay|quartier|qt|q\.|الحي|حي)\s+([A-Za-zÀ-ÿ\u0600-\u06FF0-9'\s-]{2,28}?)(?=[,;|\n]|(?:imm|appt|apt|etage|étage|bd|av|rue|casablanca|casa|dar\s*lbida|rabat|marrakech|kech|tanger|tanja|fes|fès|agadir|meknes|oujda|kenitra|tetouan|sale|salé|temara|dakhla|laayoune|\d{5}|$))/i;
const LANDMARK_RE = /(?:7da|hdaya|a\s*cote\s*de|à\s*côté\s*de|pres\s*de|près\s*de|goudam|devant|face\s*a|face\s*à|en\s*face\s*de|حدا|قدام|قرب|بجانب|أمام)\s+([^,;\n]{2,36})/i;

const STREET_EXTRACT_RE = /\b(av\.?|ave\.?|avenue|bd\.?|blvd\.?|boulevard|rue|zen9a|zanka|derb|drb|route|rte\.?|شارع|زنقة|درب|طريق)\s+([^,;\n]{2,40}?)(?=[,;|\n]|(?:hay|quartier|imm|appt|apt|etage|étage|res|rés|\d{5}|$))/i;

const WELL_KNOWN_NEIGHBOURHOODS: readonly string[] = [
  "maarif", "maârif", "gauthier", "racine", "bourgogne", "anfa", "ain diab", "aïn diab",
  "californie", "hay hassani", "hay mohammadi", "sidi maarouf", "sidi bernoussi",
  "derb sultan", "derb ghalef", "ain sebaa", "aïn sebaâ", "habous", "palmier", "mers sultan",
  "agdal", "hay riad", "hassan", "souissi", "ocean", "océan", "yaacoub el mansour",
  "gueliz", "guéliz", "hivernage", "medina", "médina", "targa", "daoudiate", "semmalia",
  "malabata", "iberia", "marshane", "beni makada", "val fleuri", "talborjt", "dakhla",
  "founty", "hay salam", "hay mohammadi", "narjis", "saiss", "atlas", "hamria", "al qods",
];

function matchCity(raw: string): { entry: CityLexiconEntry; matchedAlias: string } | null {
  const normLat = normalizeLatin(raw);
  const normAr = normalizeArabic(raw);

  // First pass: check longer aliases first so "dar bouazza" beats "casa", etc.
  let best: { entry: CityLexiconEntry; matchedAlias: string; score: number } | null = null;
  for (const entry of MOROCCO_CITY_LEXICON) {
    for (const alias of entry.aliases) {
      if (/^\d{5}$/.test(alias)) continue;
      if (/[\u0600-\u06FF]/.test(alias)) {
        const na = normalizeArabic(alias);
        if (na && normAr.includes(na) && (!best || na.length > best.score)) {
          best = { entry, matchedAlias: alias, score: na.length };
        }
      } else {
        const nl = normalizeLatin(alias);
        if (!nl) continue;
        const escaped = nl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const re = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`);
        if (re.test(normLat) && (!best || nl.length > best.score)) {
          best = { entry, matchedAlias: alias, score: nl.length };
        }
      }
    }
  }
  return best ? { entry: best.entry, matchedAlias: best.matchedAlias } : null;
}

function normalizePhoneMA(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("00212") && digits.length === 14) return "0" + digits.slice(5);
  if (digits.startsWith("212") && digits.length === 12) return "0" + digits.slice(3);
  return digits;
}

/** Parse a free-form Moroccan address (FR/AR/Darija/Arabizi) into structured delivery fields. */
export function parseMoroccanAddress(raw: string): ParsedMoroccanAddress {
  const cleaned = raw.replace(/\s+/g, " ").trim();
  const warnings: string[] = [];
  if (!cleaned) {
    return {
      raw,
      apartment: null,
      floor: null,
      building: null,
      residence: null,
      streetType: null,
      street: null,
      neighbourhood: null,
      landmark: null,
      city: null,
      cityAr: null,
      communeCode: null,
      regionCode: null,
      postcode: null,
      phone: null,
      canonical: "",
      confidence: 0,
      warnings: ["empty_address"],
    };
  }

  let working = cleaned;

  // Phone extraction (strip so its digits don't confuse street/postcode numbers).
  let phone: string | null = null;
  const phoneMatch = PHONE_RE.exec(working);
  if (phoneMatch) {
    phone = normalizePhoneMA(phoneMatch[0]);
    working = working.replace(phoneMatch[0], " ");
  }

  // Postcode extraction
  let postcode: string | null = null;
  const pcMatch = POSTCODE_RE.exec(working);
  if (pcMatch?.[1]) {
    postcode = pcMatch[1];
  }

  // City match (also infer city from postcode prefix if text omitted city name).
  const cityMatch = matchCity(working);
  let cityEntry: CityLexiconEntry | null = cityMatch?.entry ?? null;
  if (!cityEntry && postcode) {
    const p2 = postcode.slice(0, 2);
    cityEntry = MOROCCO_CITY_LEXICON.find((c) => c.postcodePrefix === p2) ?? null;
    if (cityEntry) warnings.push("city_inferred_from_postcode");
  }
  if (cityEntry && postcode && !postcode.startsWith(cityEntry.postcodePrefix)) {
    warnings.push("postcode_city_prefix_mismatch");
  }

  // Building / Residence / Apartment / Floor
  const aptMatch = APT_RE.exec(working);
  const apartment = aptMatch?.[1]?.trim() ?? null;

  const floorMatch = FLOOR_RE.exec(working) ?? FLOOR_ORDINAL_RE.exec(working);
  let floor: string | null = floorMatch?.[1]?.trim() ?? null;
  if (floor && /^rez/i.test(floor)) floor = "RDC";

  const bldMatch = BUILDING_RE.exec(working);
  const building = bldMatch?.[1]?.trim() ?? null;

  const resMatch = RESIDENCE_RE.exec(working);
  const lotMatch = LOT_RE.exec(working);
  const residence = resMatch?.[1]?.trim() ?? (lotMatch?.[1] ? `Lot ${lotMatch[1].trim()}` : null);

  // Landmark
  const lmMatch = LANDMARK_RE.exec(working);
  const landmark = lmMatch?.[1]?.trim() ?? null;

  // Street
  const stMatch = STREET_EXTRACT_RE.exec(working);
  let streetType: string | null = null;
  let street: string | null = null;
  if (stMatch?.[1] && stMatch[2]) {
    const key = stMatch[1].replace(/\.$/, "").toLowerCase();
    streetType = STREET_TYPE_LABELS[key] ?? key;
    const rawStreetName = stMatch[2].trim();
    street = `${streetType === "zone_industrielle" ? "ZI" : streetType[0]!.toUpperCase() + streetType.slice(1)} ${rawStreetName}`;
  }

  // Neighbourhood (explicit "Hay ..." first, then known Casablanca/Rabat/Marrakech/etc. districts).
  let neighbourhood: string | null = null;
  const hayMatch = HAY_RE.exec(working);
  if (hayMatch?.[1]) {
    neighbourhood = hayMatch[1].trim();
  } else {
    const normLat = normalizeLatin(working);
    for (const district of WELL_KNOWN_NEIGHBOURHOODS) {
      const escaped = district.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (new RegExp(`(?:^|[^a-z])${escaped}(?:$|[^a-z])`).test(normLat)) {
        neighbourhood = district
          .split(" ")
          .map((w) => w[0]!.toUpperCase() + w.slice(1))
          .join(" ");
        break;
      }
    }
  }

  if (!cityEntry) warnings.push("missing_city");
  if (!street && !neighbourhood && !landmark && !residence) warnings.push("insufficient_street_detail");

  let score = 0;
  if (cityEntry) score += 0.35;
  if (postcode) score += 0.1;
  if (street) score += 0.2;
  if (neighbourhood) score += 0.15;
  if (building || residence) score += 0.1;
  if (apartment || floor) score += 0.05;
  if (landmark) score += 0.05;
  if (warnings.includes("postcode_city_prefix_mismatch")) score = Math.max(0.1, score - 0.15);

  const parts: string[] = [];
  if (apartment) parts.push(`Appt ${apartment}`);
  if (floor) parts.push(`Etage ${floor}`);
  if (building) parts.push(`Imm ${building}`);
  if (residence) parts.push(residence);
  if (street) parts.push(street);
  if (neighbourhood) parts.push(neighbourhood);
  if (postcode) parts.push(postcode);
  if (cityEntry) parts.push(cityEntry.canonical);

  return {
    raw,
    apartment,
    floor,
    building,
    residence,
    streetType,
    street,
    neighbourhood,
    landmark,
    city: cityEntry?.canonical ?? null,
    cityAr: cityEntry?.ar ?? null,
    communeCode: cityEntry?.code ?? null,
    regionCode: cityEntry?.regionCode ?? null,
    postcode,
    phone,
    canonical: parts.join(", "),
    confidence: Number(Math.min(1, score).toFixed(2)),
    warnings,
  };
}
