import { onlyDigits } from "./digits.js";

/** Structural validators for common Moroccan corporate/social tax identifiers. */
export function validateIf(input: string): { valid: boolean; normalized: string } {
  const d = onlyDigits(input);
  return { valid: d.length >= 6 && d.length <= 9, normalized: d };
}

export function validateCnss(input: string): { valid: boolean; normalized: string } {
  const d = onlyDigits(input);
  return { valid: d.length >= 7 && d.length <= 9, normalized: d };
}

export function validatePatente(input: string): { valid: boolean; normalized: string } {
  const d = onlyDigits(input);
  return { valid: d.length >= 6 && d.length <= 10, normalized: d };
}

export function validateRc(input: string): { valid: boolean; normalized: string } {
  const d = onlyDigits(input);
  return { valid: d.length >= 1 && d.length <= 8, normalized: d };
}

/** Format an amount in Moroccan Dirhams (MAD / DH). */
export function formatMad(amount: number, locale: "fr-MA" | "ar-MA" | "en-US" = "fr-MA"): string {
  const num = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  if (locale === "ar-MA") return `${num} د.م.`;
  if (locale === "en-US") return `${num} MAD`;
  return `${num} DH`;
}

// French number-to-words converter tailored for Moroccan invoices ("dirhams / centimes")
const FR_UNITS = [
  "zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf",
  "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize",
];

function frUnder100(n: number): string {
  if (n < 17) return FR_UNITS[n]!;
  if (n < 20) return `dix-${FR_UNITS[n - 10]!}`;
  const tens = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante", "soixante", "quatre-vingt", "quatre-vingt"];
  const t = Math.floor(n / 10);
  const u = n % 10;
  if (t === 7 || t === 9) {
    const base = tens[t]!;
    if (n === 71) return "soixante et onze";
    return `${base}-${frUnder100(10 + u)}`;
  }
  if (t === 8 && u === 0) return "quatre-vingts";
  if (u === 0) return tens[t]!;
  if (u === 1 && t <= 6) return `${tens[t]!} et un`;
  return `${tens[t]!}-${FR_UNITS[u]!}`;
}

function frUnder1000(n: number): string {
  if (n < 100) return frUnder100(n);
  const h = Math.floor(n / 100);
  const rem = n % 100;
  const hWord = h === 1 ? "cent" : `${FR_UNITS[h]!} cent${rem === 0 ? "s" : ""}`;
  return rem === 0 ? hWord : `${hWord} ${frUnder100(rem)}`;
}

function frInteger(n: number): string {
  if (n === 0) return "zéro";
  const parts: string[] = [];
  const billions = Math.floor(n / 1_000_000_000);
  let rem = n % 1_000_000_000;
  const millions = Math.floor(rem / 1_000_000);
  rem %= 1_000_000;
  const thousands = Math.floor(rem / 1000);
  rem %= 1000;

  if (billions > 0) parts.push(`${frUnder1000(billions)} milliard${billions > 1 ? "s" : ""}`);
  if (millions > 0) parts.push(`${frUnder1000(millions)} million${millions > 1 ? "s" : ""}`);
  if (thousands > 0) parts.push(thousands === 1 ? "mille" : `${frUnder1000(thousands)} mille`);
  if (rem > 0) parts.push(frUnder1000(rem));
  return parts.join(" ");
}

/**
 * Convert a MAD invoice total to legal French wording (e.g. "mille deux cent cinquante dirhams et cinquante centimes").
 */
export function madToFrenchWords(amount: number): string {
  const abs = Math.abs(amount);
  const intPart = Math.floor(abs);
  const cents = Math.round((abs - intPart) * 100);
  const carry = cents === 100 ? 1 : 0;
  const finalInt = intPart + carry;
  const finalCents = cents === 100 ? 0 : cents;
  const dirhamWord = finalInt <= 1 ? "dirham" : "dirhams";
  const prefix = amount < 0 ? "moins " : "";
  if (finalCents === 0) {
    return `${prefix}${frInteger(finalInt)} ${dirhamWord}`;
  }
  const centWord = finalCents === 1 ? "centime" : "centimes";
  return `${prefix}${frInteger(finalInt)} ${dirhamWord} et ${frInteger(finalCents)} ${centWord}`;
}
