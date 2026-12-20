import { onlyDigits } from "./digits.js";

export type PhoneType = "mobile" | "landline" | "unknown";
export type CarrierHint = "Maroc Telecom (IAM)" | "Orange Maroc" | "Inwi" | "Mixed / Ported" | "Unknown";

export interface MoroccanPhoneResult {
  valid: boolean;
  e164: string | null;
  national: string | null;
  international: string | null;
  type: PhoneType;
  carrierHint: CarrierHint;
  areaHint: string | null;
  portabilityNote: string;
}

const LANDLINE_AREAS: Record<string, string> = {
  "0520": "Casablanca / Central (Orange)",
  "0521": "Casablanca / Central",
  "0522": "Casablanca",
  "0523": "El Jadida / Settat / Mohammedia",
  "0524": "Marrakech / Safi / Essaouira",
  "0525": "Marrakech / South-Central",
  "0526": "National / VoIP Fixed-Wireless",
  "0527": "National / VoIP Fixed-Wireless",
  "0528": "Agadir / Souss / Guelmim / Laâyoune / Dakhla",
  "0529": "Casablanca / Greater Metro",
  "0530": "Rabat / National",
  "0531": "Tanger / North",
  "0532": "Fès / Oriental / North",
  "0535": "Fès / Meknès / Taza / Errachidia",
  "0536": "Oujda / Nador / Oriental",
  "0537": "Rabat / Salé / Kénitra",
  "0538": "Rabat / Salé / VoIP",
  "0539": "Tanger / Tétouan / Al Hoceima / Larache",
};

function detectCarrierHint(nsn9: string): CarrierHint {
  const p2 = nsn9.slice(0, 2);
  const p3 = nsn9.slice(0, 3);
  if (p2.startsWith("6")) {
    if (["61", "62", "63", "64", "65", "66"].includes(p2)) return "Maroc Telecom (IAM)";
    if (p2 === "67" || p2 === "60" || p3 === "690" || p3 === "691" || p3 === "693") return "Inwi";
    if (p2 === "68" || p3 === "698" || p3 === "699") return "Orange Maroc";
    return "Mixed / Ported";
  }
  if (p2.startsWith("7")) {
    if (["708", "718", "728"].includes(p3) || p2 === "78" || p2 === "79") return "Orange Maroc";
    if (["700", "701", "702", "703", "704", "705", "706", "707"].includes(p3)) return "Maroc Telecom (IAM)";
    if (["710", "711", "712", "713", "714", "715"].includes(p3)) return "Inwi";
    return "Mixed / Ported";
  }
  return "Unknown";
}

/**
 * Parse and validate a Moroccan phone number (ANRT 10-digit national / +212 E.164).
 * Accepts "+2126...", "002126...", "2126...", "06...", or Arabic-Indic numerals.
 */
export function parseMoroccanPhone(input: string): MoroccanPhoneResult {
  const digits = onlyDigits(input);
  let nsn9: string | null = null;

  if (digits.startsWith("00212") && digits.length === 14) {
    nsn9 = digits.slice(5);
  } else if (digits.startsWith("212") && digits.length === 12) {
    nsn9 = digits.slice(3);
  } else if (digits.startsWith("0") && digits.length === 10) {
    nsn9 = digits.slice(1);
  } else if (digits.length === 9 && /^[567]/.test(digits)) {
    nsn9 = digits;
  }

  const note = "Prefix indicates original ANRT block; number portability allows switching carriers.";
  if (!nsn9 || !/^[567]\d{8}$/.test(nsn9)) {
    return {
      valid: false,
      e164: null,
      national: null,
      international: null,
      type: "unknown",
      carrierHint: "Unknown",
      areaHint: null,
      portabilityNote: note,
    };
  }

  const nat = `0${nsn9}`;
  const type: PhoneType = nsn9.startsWith("5") ? "landline" : "mobile";
  const areaHint = type === "landline" ? (LANDLINE_AREAS[nat.slice(0, 4)] ?? "Morocco Landline") : null;
  const carrierHint = type === "mobile" ? detectCarrierHint(nsn9) : "Mixed / Ported";

  return {
    valid: true,
    e164: `+212${nsn9}`,
    national: `${nat.slice(0, 2)} ${nat.slice(2, 4)} ${nat.slice(4, 6)} ${nat.slice(6, 8)} ${nat.slice(8, 10)}`,
    international: `+212 ${nsn9.slice(0, 1)} ${nsn9.slice(1, 3)} ${nsn9.slice(3, 5)} ${nsn9.slice(5, 7)} ${nsn9.slice(7, 9)}`,
    type,
    carrierHint,
    areaHint,
    portabilityNote: note,
  };
}
