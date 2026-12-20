import { computeMod97Key, onlyDigits } from "./digits.js";

export interface IceValidationResult {
  valid: boolean;
  raw: string;
  formatted: string | null;
  companyRoot: string | null;
  establishmentCode: string | null;
  isHeadquarters: boolean;
  checkKey: string | null;
  expectedKey: string | null;
  reason?: string;
}

/**
 * Validate a 15-digit Moroccan ICE (Identifiant Commun de l'Entreprise).
 * Structure: 9-digit entity root + 4-digit establishment code + 2-digit Mod-97 check key.
 * Note: Legacy pre-2011 exceptions may exist in DGI registries even without Mod-97 parity.
 */
export function validateIce(input: string): IceValidationResult {
  const raw = onlyDigits(input);
  if (raw.length !== 15) {
    return {
      valid: false,
      raw,
      formatted: null,
      companyRoot: null,
      establishmentCode: null,
      isHeadquarters: false,
      checkKey: null,
      expectedKey: null,
      reason: `Expected 15 digits, received ${raw.length}.`,
    };
  }
  const base13 = raw.slice(0, 13);
  const companyRoot = raw.slice(0, 9);
  const establishmentCode = raw.slice(9, 13);
  const checkKey = raw.slice(13, 15);
  const expectedKey = computeMod97Key(base13);
  const valid = checkKey === expectedKey;
  return {
    valid,
    raw,
    formatted: `${companyRoot} ${establishmentCode} ${checkKey}`,
    companyRoot,
    establishmentCode,
    isHeadquarters: establishmentCode === "0000",
    checkKey,
    expectedKey,
    ...(valid
      ? {}
      : {
          reason: `Mod-97 check key mismatch (got ${checkKey}, expected ${expectedKey}). Legacy pre-2011 ICEs may differ.`,
        }),
  };
}

/** Generate a mathematically valid 15-digit ICE from a 9-digit root and 4-digit establishment code. */
export function buildIce(companyRoot: string, establishmentCode = "0000"): string {
  const root = onlyDigits(companyRoot).padStart(9, "0").slice(-9);
  const est = onlyDigits(establishmentCode).padStart(4, "0").slice(-4);
  const base = `${root}${est}`;
  return `${base}${computeMod97Key(base)}`;
}
