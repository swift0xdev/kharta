/** Normalize Arabic-Indic (٠-٩) and Persian (۰-۹) digits to ASCII 0-9. */
export function asciiDigits(input: string): string {
  return input
    .replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (c) => String(c.charCodeAt(0) - 0x06f0));
}

export function onlyDigits(input: string): string {
  return asciiDigits(input).replace(/\D/g, "");
}

/** ISO 7064 Mod-97-10 remainder on arbitrarily long uppercase alphanumeric string. */
export function iso7064Mod97(input: string): number {
  let rem = 0;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    if (ch >= 48 && ch <= 57) {
      rem = (rem * 10 + (ch - 48)) % 97;
    } else if (ch >= 65 && ch <= 90) {
      const val = ch - 55; // A=10 .. Z=35
      rem = (rem * 100 + val) % 97;
    }
  }
  return rem;
}

/** Compute 2-digit Moroccan Modulo-97 check key: 97 - ((base * 100) % 97). */
export function computeMod97Key(baseDigits: string): string {
  const num = BigInt(baseDigits);
  const key = 97n - ((num * 100n) % 97n);
  return key.toString().padStart(2, "0");
}
