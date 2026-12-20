import { computeMod97Key, iso7064Mod97, onlyDigits } from "./digits.js";

/** Common Bank Al-Maghrib 3-digit bank institution codes (public registry references). */
export const MA_BANK_CODES: Record<string, string> = {
  "001": "Bank Al-Maghrib",
  "002": "Bank of Africa (BMCE)",
  "007": "Attijariwafa Bank",
  "011": "Bank of Africa",
  "013": "BMCI",
  "021": "Crédit du Maroc",
  "022": "Société Générale Maroc (Saham Bank)",
  "050": "Al Barid Bank",
  "101": "Banque Centrale Populaire",
  "145": "Banque Populaire Centre-Sud",
  "150": "Banque Populaire Fès-Meknès",
  "157": "Banque Populaire Oujda",
  "164": "Banque Populaire Tanger-Tétouan",
  "178": "Banque Populaire Casablanca",
  "181": "Banque Populaire Rabat-Kénitra",
  "190": "Banque Populaire Marrakech-Béni Mellal",
  "225": "Crédit Agricole du Maroc",
  "230": "CIH Bank",
  "310": "Trésorerie Générale du Royaume (TGR)",
  "350": "Al Barid Bank",
  "360": "CDG Capital",
  "362": "CFG Bank",
  "366": "Umnia Bank",
  "367": "Bank Assafa",
  "368": "BTI Bank",
  "369": "Bank Al Yousr",
};

export interface RibValidationResult {
  valid: boolean;
  formatted: string | null;
  raw: string;
  bankCode: string | null;
  bankName: string | null;
  branchCode: string | null;
  accountNumber: string | null;
  checkKey: string | null;
  expectedKey: string | null;
  iban: string | null;
  reason?: string;
}

/** Validate and parse a 24-digit Moroccan RIB using Bank Al-Maghrib Mod-97 rule. */
export function validateRib(input: string): RibValidationResult {
  const raw = onlyDigits(input);
  if (raw.length !== 24) {
    return {
      valid: false,
      formatted: null,
      raw,
      bankCode: null,
      bankName: null,
      branchCode: null,
      accountNumber: null,
      checkKey: null,
      expectedKey: null,
      iban: null,
      reason: `Expected 24 digits, received ${raw.length}.`,
    };
  }

  const bankCode = raw.slice(0, 3);
  const branchCode = raw.slice(3, 6);
  const accountNumber = raw.slice(6, 22);
  const checkKey = raw.slice(22, 24);
  const expectedKey = computeMod97Key(raw.slice(0, 22));
  const valid = checkKey === expectedKey;
  const bankName = MA_BANK_CODES[bankCode] ?? null;
  const formatted = `${bankCode} ${branchCode} ${accountNumber} ${checkKey}`;
  const iban = valid ? ribToIban(raw) : null;

  return {
    valid,
    formatted,
    raw,
    bankCode,
    bankName,
    branchCode,
    accountNumber,
    checkKey,
    expectedKey,
    iban,
    ...(valid ? {} : { reason: `Check key mismatch (got ${checkKey}, expected ${expectedKey}).` }),
  };
}

/** Build a valid 24-digit Moroccan RIB from bank(3), branch(3), and account(16). */
export function buildRib(bankCode: string, branchCode: string, accountNumber: string): string {
  const b = onlyDigits(bankCode).padStart(3, "0").slice(-3);
  const c = onlyDigits(branchCode).padStart(3, "0").slice(-3);
  const a = onlyDigits(accountNumber).padStart(16, "0").slice(-16);
  const base = `${b}${c}${a}`;
  return `${base}${computeMod97Key(base)}`;
}

/** Convert a 24-digit Moroccan RIB into a 28-character ISO-13616 Moroccan IBAN (`MAkk...`). */
export function ribToIban(ribInput: string): string {
  const rib = onlyDigits(ribInput);
  if (rib.length !== 24) throw new Error("RIB must contain exactly 24 digits.");
  const rearranged = `${rib}MA00`;
  const check = (98 - iso7064Mod97(rearranged)).toString().padStart(2, "0");
  return `MA${check}${rib}`;
}

export interface IbanValidationResult {
  valid: boolean;
  country: string;
  formatted: string | null;
  ribValid: boolean;
  rib: string | null;
  reason?: string;
}

/** Validate a 28-character Moroccan IBAN (`MA` + 2 check digits + 24-digit RIB). */
export function validateMoroccanIban(input: string): IbanValidationResult {
  const clean = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!clean.startsWith("MA") || clean.length !== 28) {
    return {
      valid: false,
      country: clean.slice(0, 2),
      formatted: null,
      ribValid: false,
      rib: null,
      reason: `Expected 28 characters starting with MA, got ${clean.length}.`,
    };
  }
  const rib = clean.slice(4);
  if (!/^\d{24}$/.test(rib)) {
    return {
      valid: false,
      country: "MA",
      formatted: null,
      ribValid: false,
      rib: null,
      reason: "IBAN body must be 24 numeric digits.",
    };
  }
  const modOk = iso7064Mod97(`${clean.slice(4)}${clean.slice(0, 4)}`) === 1;
  const ribOk = validateRib(rib).valid;
  const formatted = clean.replace(/(.{4})/g, "$1 ").trim();
  const valid = modOk && ribOk;
  return {
    valid,
    country: "MA",
    formatted,
    ribValid: ribOk,
    rib,
    ...(valid
      ? {}
      : {
          reason: !modOk
            ? "ISO 7064 Mod-97-10 IBAN check failed."
            : "Embedded 24-digit RIB check key failed.",
        }),
  };
}
