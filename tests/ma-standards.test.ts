import { describe, expect, test } from "bun:test";
import {
  asciiDigits,
  buildIce,
  buildRib,
  formatMad,
  madToFrenchWords,
  parseMoroccanPhone,
  redactPII,
  rehydratePII,
  ribToIban,
  scanMoroccanPII,
  validateCin,
  validateCnss,
  validateIce,
  validateIf,
  validateMoroccanIban,
  validatePatente,
  validateRc,
  validateRib,
} from "@kharta/ma-standards";

describe("@kharta/ma-standards — banking, fiscal, CIN & telecom", () => {
  test("validates and builds Moroccan 24-digit RIB + 28-char IBAN", () => {
    const rib = buildRib("007", "810", "0000123456789234");
    expect(rib.length).toBe(24);
    const res = validateRib(rib);
    expect(res.valid).toBe(true);
    expect(res.bankName).toBe("Attijariwafa Bank");
    expect(res.iban).toBe(ribToIban(rib));

    const bad = rib.slice(0, 23) + (rib[23] === "0" ? "1" : "0");
    expect(validateRib(bad).valid).toBe(false);

    const ibanCheck = validateMoroccanIban(res.iban!);
    expect(ibanCheck.valid).toBe(true);
    expect(ibanCheck.ribValid).toBe(true);
    expect(validateMoroccanIban("FR7630006000011234567890189").valid).toBe(false);
    expect(asciiDigits("٠١٢٣٤٥٦٧٨٩")).toBe("0123456789");
  });

  test("validates 15-digit ICE and fiscal identifiers", () => {
    expect(validateIce("003976749000084").valid).toBe(true);
    expect(validateIce("003976749000084").isHeadquarters).toBe(true);
    const generated = buildIce("123456789", "0002");
    expect(validateIce(generated).valid).toBe(true);
    expect(validateIce(generated).isHeadquarters).toBe(false);
    expect(validateIce("003976749000000").valid).toBe(false);
    expect(validateIf("12345678").valid).toBe(true);
    expect(validateCnss("123456789").valid).toBe(true);
    expect(validatePatente("12345678").valid).toBe(true);
    expect(validateRc("45123").valid).toBe(true);
  });

  test("parses CIN, +212 ANRT phone numbers, and MAD invoice words", () => {
    const cin = validateCin("be 123456");
    expect(cin.valid).toBe(true);
    expect(cin.normalized).toBe("BE123456");
    expect(cin.regionHint).toBe("Casablanca-Anfa");
    expect(cin.masked).toBe("BE****56");

    const p1 = parseMoroccanPhone("+212 6 61 23 45 67");
    expect(p1.valid).toBe(true);
    expect(p1.e164).toBe("+212661234567");
    expect(p1.carrierHint).toBe("Maroc Telecom (IAM)");
    const p2 = parseMoroccanPhone("00212522112233");
    expect(p2.type).toBe("landline");
    expect(p2.areaHint).toBe("Casablanca");
    expect(parseMoroccanPhone("0812345678").valid).toBe(false);

    expect(formatMad(1250.5, "en-US")).toContain("MAD");
    expect(madToFrenchWords(1250.5)).toBe("mille deux cent cinquante dirhams et cinquante centimes");
    expect(madToFrenchWords(1)).toBe("un dirham");
  });

  test("CNDP Loi 09-08 PII scanner detects and reversibly tokenizes Moroccan data", () => {
    const rib = buildRib("230", "780", "1234567890123456");
    const sample = `Client bita9a BE998877, nemra 0661234567, RIB ${rib}, ICE 003976749000084, mail user@0xswift.space`;
    const matches = scanMoroccanPII(sample);
    const kinds = new Set(matches.map((m) => m.kind));
    expect(kinds.has("CIN")).toBe(true);
    expect(kinds.has("PHONE_MA")).toBe(true);
    expect(kinds.has("RIB")).toBe(true);
    expect(kinds.has("ICE")).toBe(true);
    expect(kinds.has("EMAIL")).toBe(true);

    const { redacted, vault } = redactPII(sample);
    expect(redacted).not.toContain(rib);
    expect(redacted).not.toContain("BE998877");
    expect(redacted).not.toContain("0661234567");
    expect(rehydratePII(redacted, vault)).toBe(sample);

    // Non-PII order text should produce zero matches
    expect(scanMoroccanPII("Order SKU-2026-001 delivered at 14:35 on 2026-12-20").length).toBe(0);
  });
});
