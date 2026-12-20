import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { validateIce, validateMoroccanIban, validateRib } from "../packages/ma-standards/src/index.js";
import { auditMoroccoGeoJson } from "../packages/geo-audit/src/index.js";
import {
  arbInt,
  createBowtieGeoJson,
  forAll,
  generateCin,
  generateGpsTrack,
  generateInvalidIce,
  generateInvalidRib,
  generatePhoneMa,
  generateSyntheticCodOrders,
  generateValidIbanMa,
  generateValidIce,
  generateValidRib,
  mutateFlipWinding,
  mutateProjectToMeters,
  mutateTo16Regions,
  mutateTruncateSouth,
  mutateUncloseRings,
  SeededRng,
  type SimpleGeoJsonCollection,
} from "../packages/testing-kit/src/index.js";

describe("@kharta/testing-kit", () => {
  test("SeededRng is 100% reproducible across instances", () => {
    const a = new SeededRng(1337);
    const b = new SeededRng(1337);
    for (let i = 0; i < 20; i++) {
      expect(a.int(0, 1000)).toBe(b.int(0, 1000));
    }
    expect(a.uuid()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  test("generates mathematically valid and invalid Moroccan identifiers", () => {
    const rng = new SeededRng(42);
    for (let i = 0; i < 25; i++) {
      const rib = generateValidRib(rng);
      expect(validateRib(rib).valid).toBe(true);
      expect(validateRib(generateInvalidRib(rng)).valid).toBe(false);
      expect(validateMoroccanIban(generateValidIbanMa(rng, rib)).valid).toBe(true);
      expect(validateIce(generateValidIce(rng)).valid).toBe(true);
      expect(validateIce(generateInvalidIce(rng)).valid).toBe(false);
      expect(generateCin(rng)).toMatch(/^[A-Z]{1,2}\d{5,6}$/);
      expect(generatePhoneMa(rng, "e164")).toMatch(/^\+212[567]\d{8}$/);
    }
  });

  test("generates deterministic COD orders and GPS tracks", () => {
    const o1 = generateSyntheticCodOrders(40, 99);
    const o2 = generateSyntheticCodOrders(40, 99);
    expect(o1).toEqual(o2);
    expect(new Set(o1.map((o) => o.script)).size).toBeGreaterThanOrEqual(3);

    const track = generateGpsTrack([-7.5898, 33.5731], [-15.9399, 23.7152], 12, 7);
    expect(track.length).toBe(12);
    expect(track[0]!.speedKmh).toBe(0);
    expect(track[11]!.speedKmh).toBe(0);
  });

  test("GeoJSON mutators trigger @kharta/geo-audit rules", async () => {
    const fc = JSON.parse(
      await readFile(resolve(import.meta.dir, "../packages/data/data/regions.geojson"), "utf8")
    ) as SimpleGeoJsonCollection;
    expect(auditMoroccoGeoJson(fc, { expectRegions: true }).passed).toBe(true);

    const truncated = mutateTruncateSouth(fc, 28.0);
    expect(auditMoroccoGeoJson(truncated, { expectRegions: true }).findings.length).toBeGreaterThan(0);

    const r16 = mutateTo16Regions(fc);
    expect(auditMoroccoGeoJson(r16, { expectRegions: true }).findings.some((f) => f.ruleId === "MA002")).toBe(true);

    const flipped = mutateFlipWinding(fc);
    expect(auditMoroccoGeoJson(flipped).findings.length).toBeGreaterThan(0);

    const unclosed = mutateUncloseRings(fc);
    expect(auditMoroccoGeoJson(unclosed).findings.length).toBeGreaterThan(0);

    const meters = mutateProjectToMeters(fc);
    expect(auditMoroccoGeoJson(meters).findings.length).toBeGreaterThan(0);

    const bowtie = createBowtieGeoJson();
    expect(auditMoroccoGeoJson(bowtie).findings.length).toBeGreaterThan(0);
  });

  test("forAll runner passes valid properties and shrinks failing counterexamples", () => {
    const ok = forAll(arbInt(-100, 100), (x) => x + 0 === x, { runs: 60 });
    expect(ok.passed).toBe(true);

    const fail = forAll(arbInt(0, 1000), (x) => x < 10, { runs: 100, seed: 1 });
    expect(fail.passed).toBe(false);
    expect(fail.shrunkCounterexample).toBe(10);
  });
});
