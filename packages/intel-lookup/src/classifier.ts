import { MOROCCO_AIRPORTS, MOROCCO_SHORT_CODES, decodeMoroccanPlate, lookupInternationalDialCode } from "@kharta/ma-directory";
import type { IntelInputKind } from "./types.js";

const ARABIC_INDIC = /[٠-٩۰-۹]/g;
export function normalizeDigits(s: string): string {
  return s.replace(ARABIC_INDIC, (ch) => {
    const cp = ch.codePointAt(0)!;
    return String(cp >= 0x06f0 ? cp - 0x06f0 : cp - 0x0660);
  });
}

export interface ClassificationResult {
  readonly kind: IntelInputKind;
  readonly confidence: number;
  readonly hint: string;
}

const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const COORD_RE = /^\s*(-?\d{1,3}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;
const IBAN_MA_RE = /^MA\d{2}[\s-]?(?:\d{4}[\s-]?){5}\d{4}$/i;
const CIN_STANDALONE_RE = /^(?:CIN|CNIE|بطاقة(?:\s*وطنية)?)?[\s:#-]*([A-Za-z]{1,2})\s?(\d{3,7})$/i;
const POSTCODE_RE = /^[1-9]\d{4}$/;

/** Automatically classify any raw user input into its primary Moroccan lookup type. */
export function classifyInput(raw: string): ClassificationResult {
  const text = normalizeDigits(raw).trim();
  if (!text) return { kind: "unknown", confidence: 0, hint: "empty" };

  if (EMAIL_RE.test(text)) return { kind: "email", confidence: 0.99, hint: "email" };

  // GPS coordinates (supports both lat,lon and lon,lat ordering heuristics for Morocco)
  const cm = COORD_RE.exec(text);
  if (cm?.[1] && cm[2]) {
    const a = Number(cm[1]);
    const b = Number(cm[2]);
    if (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180) {
      return { kind: "coords", confidence: 0.96, hint: "gps_pair" };
    }
  }

  const digits = text.replace(/\D/g, "");
  const hasLetters = /[a-zA-Z\u0600-\u06FF\u2D30-\u2D7F]/.test(text);

  // Short emergency / utility codes (exact match only, e.g. 15, 19, 150, 177, 112, 888, 121, 220)
  if (!hasLetters && MOROCCO_SHORT_CODES.some((s) => s.code === digits) && text.replace(/[\s-]/g, "") === digits) {
    return { kind: "short_code", confidence: 0.98, hint: "anrt_short_code" };
  }

  // Airport IATA / ICAO code
  if (/^[A-Za-z]{3,4}$/.test(text)) {
    const u = text.toUpperCase();
    if (MOROCCO_AIRPORTS.some((a) => a.iata === u || a.icao === u)) {
      return { kind: "airport_iata", confidence: 0.97, hint: "airport_code" };
    }
  }

  // IBAN MA
  if (IBAN_MA_RE.test(text)) {
    return { kind: "iban", confidence: 0.99, hint: "iban_ma" };
  }

  // Pure digit formats (RIB 24, ICE 15, Phone 9/10/12/14, Postcode 5, Fiscal IF/CNSS/Patente 7-9)
  const strippedNoSep = text.replace(/[\s.()-]/g, "").replace(/^\+/, "");
  if (/^\d+$/.test(strippedNoSep)) {
    if (digits.length === 24) return { kind: "rib", confidence: 0.98, hint: "bam_rib_24" };
    if (digits.length === 15) return { kind: "ice", confidence: 0.97, hint: "dgi_ice_15" };
    if (
      (digits.startsWith("00212") && digits.length === 14) ||
      (digits.startsWith("212") && digits.length === 12) ||
      (digits.startsWith("0") && digits.length === 10 && /^[5678]/.test(digits[1] ?? "")) ||
      (digits.length === 9 && /^[5678]/.test(digits[0] ?? ""))
    ) {
      return { kind: "phone", confidence: 0.97, hint: "anrt_phone" };
    }
    if (lookupInternationalDialCode(text)) {
      return { kind: "foreign_phone", confidence: 0.93, hint: "international_cc" };
    }
    if (POSTCODE_RE.test(digits)) return { kind: "postcode", confidence: 0.92, hint: "poste_maroc_5" };
    if (digits.length >= 7 && digits.length <= 9) return { kind: "fiscal", confidence: 0.65, hint: "if_cnss_patente_candidate" };
  }

  // Vehicle registration plate (civil 12345-أ-26 or WW/CD/CMD/etc.)
  if (decodeMoroccanPlate(text).valid) {
    return { kind: "plate", confidence: 0.95, hint: "morocco_vehicle_plate" };
  }

  // Standalone CIN / CNIE
  if (CIN_STANDALONE_RE.test(text)) {
    return { kind: "cin", confidence: 0.92, hint: "cnie_format" };
  }

  // Long multi-token text with separators/sentences -> full text intelligence scan
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length >= 5 || text.length >= 42) {
    return { kind: "mixed_text", confidence: 0.85, hint: "multi_entity_text" };
  }

  if (hasLetters) return { kind: "directory_query", confidence: 0.78, hint: "name_or_place_search" };

  return { kind: "unknown", confidence: 0.1, hint: "unclassified" };
}
