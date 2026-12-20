import { lookupPartialPrefixHint } from "@kharta/ma-directory";
import type { IntelInputKind } from "./types.js";

export interface FormatExplanation {
  readonly kind: IntelInputKind;
  readonly label: string;
  readonly pattern: string;
  readonly examples: readonly string[];
  readonly tip: string;
}

export const INTEL_FORMAT_EXPLANATIONS: readonly FormatExplanation[] = [
  {
    kind: "phone",
    label: "Moroccan Phone (+212 / 06 / 07 / 05 / 08)",
    pattern: "0[5678]XX XX XX XX or +212 [5678]XX XX XX XX",
    examples: ["0661234567", "0663123456", "0700123456", "0522201122", "0800001234"],
    tip: "Mobile prefix identifies the original ANRT operator (Maroc Telecom / Orange / Inwi). MNP portability applies since 2007.",
  },
  {
    kind: "foreign_phone",
    label: "International / MRE Diaspora Caller (+CC)",
    pattern: "+<country code><subscriber digits>",
    examples: ["+33612345678", "+34612345678", "+971501234567"],
    tip: "Identifies caller country & rough timezone difference relative to Morocco (UTC+1).",
  },
  {
    kind: "rib",
    label: "Moroccan Bank Account (RIB — 24 digits)",
    pattern: "BBB CCC AAAAAAAAAAAAAAAA KK",
    examples: ["007 810 0000123456789234 XX"],
    tip: "3-digit BAM bank code + 3-digit city/branch locality hint + 16-digit account + 2-digit Mod-97 check key.",
  },
  {
    kind: "iban",
    label: "Moroccan IBAN (28 characters)",
    pattern: "MAkk + 24-digit RIB",
    examples: ["MA64 0078 1000 0012 3456 7892 34XX"],
    tip: "Verified via ISO 7064 Mod-97-10 AND embedded Bank Al-Maghrib RIB Mod-97 key.",
  },
  {
    kind: "ice",
    label: "Corporate ICE (15 digits)",
    pattern: "RRRRRRRRR EEEE KK",
    examples: ["003976749000084"],
    tip: "9-digit enterprise root + 4-digit establishment (`0000` HQ) + 2-digit Mod-97 key. Links directly to OMPIC DirectInfo.",
  },
  {
    kind: "cin",
    label: "National Identity Card (CNIE / CIN)",
    pattern: "[A-Z]{1,2} + 3..7 digits",
    examples: ["BE123456", "AB99123", "OD4421"],
    tip: "Masked automatically per CNDP Loi 09-08. Reveals original issuing prefecture hint only.",
  },
  {
    kind: "plate",
    label: "Vehicle Registration Plate",
    pattern: "<serial> | <Arabic/Latin letter> | <1..89> or WW/CD/FAR",
    examples: ["12345-أ-26", "4821 | B | 6", "WW 98421", "CD 12-4"],
    tip: "Decodes all 1–89 registration prefectures plus temporary, dealer, diplomatic, and military plates.",
  },
  {
    kind: "postcode",
    label: "Poste Maroc Postal Code (5 digits)",
    pattern: "10000..94999",
    examples: ["20060", "10100", "40000", "90020", "73000"],
    tip: "Resolves urban quarters (Maârif, Hay Riad, Guéliz, Malabata) and 2-digit regional sectors.",
  },
  {
    kind: "coords",
    label: "GPS Coordinate Pair",
    pattern: "lat, lon (or lon, lat auto-detected)",
    examples: ["33.5731, -7.5898", "-7.5898, 33.5731"],
    tip: "Returns Merchich EPSG zone (26191–26195), DMS, and nearest city, airport, port & ONCF rail station.",
  },
  {
    kind: "airport_iata",
    label: "ONDA Airport Code (IATA / ICAO)",
    pattern: "3-letter IATA or 4-letter GMxx ICAO",
    examples: ["CMN", "GMMN", "RAK", "TNG", "AGA"],
    tip: "Covers all 19 civil airports managed by ONDA across Morocco.",
  },
];

export function explainIdentifierFormat(kind: IntelInputKind): FormatExplanation | null {
  return INTEL_FORMAT_EXPLANATIONS.find((e) => e.kind === kind) ?? null;
}

/** Provide helpful real-time suggestions for partial phone prefixes or short queries. */
export function suggestQueries(raw: string): string[] {
  const q = raw.trim();
  if (!q) {
    return ["0661234567", "0700123456", "12345-أ-26", "20060", "CMN", "Attijari", "SARL AU", "Watiqa"];
  }
  const digits = q.replace(/\D/g, "");
  const out: string[] = [];
  if (digits.length >= 3 && digits.length <= 8 && digits.startsWith("0")) {
    const hint = lookupPartialPrefixHint(digits);
    if (hint) out.push(`Prefix ${hint.prefix}: ${hint.operator} — ${hint.summary}`);
  }
  if (/^[a-z]{1,2}$/i.test(q)) {
    out.push(`Try adding digits for a CNIE lookup (e.g. ${q.toUpperCase()}123456)`);
  }
  if (out.length === 0) {
    out.push("0663123456", "0522201122", "WW 98421", "Midparc", "UM5", "UNESCO");
  }
  return out;
}
