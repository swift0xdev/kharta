import { describe, expect, test } from "bun:test";
import { decodeKhb } from "@kharta/core";
import { createDefaultSearchIndex } from "@kharta/search";
import { auditMoroccoGeoJson } from "@kharta/geo-audit";
import { decodeGeoHash, decodePolyline, parseWkt } from "@kharta/formats";
import { scanMoroccanPII, validateIce, validateRib } from "@kharta/ma-standards";

function lcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

describe("fuzz & adversarial robustness", () => {
  test("decodeKhb rejects 200 random malformed buffers without crashing unexpectedly", () => {
    const rand = lcg(0xdeadbeef);
    for (let i = 0; i < 200; i++) {
      const len = Math.floor(rand() * 120);
      const buf = new Uint8Array(len);
      for (let j = 0; j < len; j++) buf[j] = Math.floor(rand() * 256);
      expect(() => decodeKhb(buf)).toThrow();
    }
  });

  test("search, PII scanner, validators, and geo-audit survive chaotic inputs", async () => {
    const idx = await createDefaultSearchIndex();
    const samples = [
      "", "   ", "\u0000\u0001\u200B", "🔥🇲🇦", "a".repeat(500), "0".repeat(200),
      "(((((", "الْـمَـغْـرِبُ", "ⵜⴰⵎⴰⵣⵉⵖⵜⵜⵜⵜ", "379528", "-99999", "{}", "null",
    ];
    for (const s of samples) {
      expect(Array.isArray(idx.search(s))).toBe(true);
      expect(Array.isArray(scanMoroccanPII(s))).toBe(true);
      expect(typeof validateRib(s).valid).toBe("boolean");
      expect(typeof validateIce(s).valid).toBe("boolean");
      expect(typeof auditMoroccoGeoJson(s).passed).toBe("boolean");
    }

    expect(() => parseWkt("NOT A WKT")).toThrow();
    expect(() => decodeGeoHash("!!!invalid!!!")).toThrow();
    expect(Array.isArray(decodePolyline(""))).toBe(true);
  });
});
