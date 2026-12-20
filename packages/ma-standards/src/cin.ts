import { asciiDigits } from "./digits.js";

/** Common Moroccan CNIE issuing-prefecture series prefixes (non-exhaustive informational hints). */
export const CIN_SERIES_HINTS: Record<string, string> = {
  A: "Rabat",
  AA: "Rabat",
  AB: "Salé",
  AD: "Témara / Skhirate",
  AE: "Salé",
  B: "Casablanca",
  BA: "Casablanca",
  BB: "Casablanca",
  BC: "Casablanca",
  BE: "Casablanca-Anfa",
  BF: "Casablanca",
  BH: "Casablanca (Aïn Sebaâ)",
  BJ: "Casablanca (Hay Hassani)",
  BK: "Casablanca (Aïn Chock)",
  BL: "Casablanca (Ben M'sick)",
  BM: "Casablanca (Moulay Rachid)",
  BW: "Casablanca (Sidi Bernoussi)",
  C: "Fès",
  CB: "Sefrou",
  CD: "Fès",
  D: "Meknès",
  DA: "Ifrane",
  DB: "Azrou",
  E: "Marrakech",
  EE: "Marrakech",
  F: "Oujda",
  FA: "Berkane",
  G: "Kénitra",
  GA: "Kénitra",
  H: "Safi",
  HH: "Safi",
  I: "Béni Mellal",
  IA: "Azilal",
  IB: "Fquih Ben Salah",
  J: "Agadir",
  JA: "Guelmim",
  JB: "Inezgane-Aït Melloul",
  JC: "Taroudant",
  JD: "Tiznit",
  JF: "Tan-Tan",
  JH: "Chtouka-Aït Baha",
  JT: "Agadir",
  K: "Tanger",
  KB: "Tanger",
  L: "Tétouan",
  LA: "Larache",
  LC: "Chefchaouen",
  M: "El Jadida",
  MA: "El Jadida",
  N: "Essaouira",
  P: "Ouarzazate",
  PA: "Tinghir / Zagora",
  Q: "Khouribga",
  R: "Al Hoceima",
  S: "Nador",
  SA: "Nador",
  SH: "Laâyoune",
  SJ: "Smara",
  SL: "Boujdour",
  OD: "Dakhla",
  T: "Mohammedia",
  U: "Errachidia",
  UA: "Midelt",
  V: "Khénifra",
  W: "Settat",
  WA: "Berrechid",
  X: "Khémisset",
  Y: "Kelâat Sraghna",
  Z: "Taza",
};

export interface CinValidationResult {
  valid: boolean;
  normalized: string;
  series: string | null;
  number: string | null;
  regionHint: string | null;
  masked: string;
}

const CIN_REGEX = /^([A-Z]{1,2})(\d{3,7})$/;

/** Parse, normalize, and optionally hint issuing series of a Moroccan CIN / CNIE. */
export function validateCin(input: string): CinValidationResult {
  const clean = asciiDigits(input)
    .toUpperCase()
    .replace(/[\s\-_.]/g, "");
  const m = CIN_REGEX.exec(clean);
  if (!m) {
    return {
      valid: false,
      normalized: clean,
      series: null,
      number: null,
      regionHint: null,
      masked: "***",
    };
  }
  const series = m[1]!;
  const number = m[2]!;
  const masked = `${series}${"*".repeat(Math.max(0, number.length - 2))}${number.slice(-2)}`;
  return {
    valid: true,
    normalized: `${series}${number}`,
    series,
    number,
    regionHint: CIN_SERIES_HINTS[series] ?? null,
    masked,
  };
}
