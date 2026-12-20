import { describe, expect, test } from "bun:test";
import {
  MOROCCAN_BANKS,
  MOROCCO_AIRPORTS,
  MOROCCO_CIN_SERIES,
  MOROCCO_CITY_PROFILES,
  MOROCCO_INDUSTRIAL_ZONES,
  MOROCCO_OPERATOR_APN,
  MOROCCO_OPERATOR_USSD,
  MOROCCO_PLATE_CODES,
  MOROCCO_PORTS,
  MOROCCO_PUBLIC_ENTITIES,
  MOROCCO_RAIL_STATIONS,
  MOROCCO_RC_COURTS,
  MOROCCO_REGIONAL_CRIS,
  MOROCCO_SHORT_CODES,
  OFFICIAL_MOROCCO_PORTALS,
  decodeMoroccanPlate,
  findBankByCode,
  findBanksByQuery,
  findIndustrialZones,
  findTribunalsByCity,
  getOperatorApn,
  getOperatorUssd,
  lookupCinSeries,
  lookupPlatePrefecture,
  resolvePhoneDetailed,
  searchDirectory,
} from "../packages/ma-directory/src/index.js";

describe("@kharta/ma-directory — Banks & SWIFT", () => {
  test("contains major Moroccan banks with SWIFT/BIC and Arabic names", () => {
    expect(MOROCCAN_BANKS.length).toBeGreaterThanOrEqual(25);
    const attijari = findBankByCode("007");
    expect(attijari).not.toBeNull();
    expect(attijari?.swiftBic).toBe("BCMAMAMC");
    expect(attijari?.headquarters).toBe("Casablanca");

    const cih = findBankByCode("230");
    expect(cih?.swiftBic).toBe("CIHMMAMC");

    const barid = findBankByCode("350");
    expect(barid?.nameFr).toContain("Barid");

    const bam = findBankByCode("001");
    expect(bam?.category).toBe("central");
    expect(bam?.headquarters).toBe("Rabat");

    expect(findBankByCode("999")).toBeNull();
  });

  test("searches banks by name, acronym, SWIFT, Arabic, and HQ city", () => {
    expect(findBanksByQuery("CIH").some((b) => b.code === "230")).toBe(true);
    expect(findBanksByQuery("BCMAMAMC").some((b) => b.code === "007")).toBe(true);
    expect(findBanksByQuery("التجاري").some((b) => b.code === "007")).toBe(true);
    expect(findBanksByQuery("Rabat").length).toBeGreaterThanOrEqual(3);
    expect(findBanksByQuery("   ")).toEqual([]);
  });

  test("every bank has a unique 3-digit BAM code", () => {
    const codes = new Set(MOROCCAN_BANKS.map((b) => b.code));
    expect(codes.size).toBe(MOROCCAN_BANKS.length);
    for (const b of MOROCCAN_BANKS) {
      expect(b.code).toMatch(/^\d{3}$/);
      expect(b.nameAr.length).toBeGreaterThan(2);
    }
  });
});

describe("@kharta/ma-directory — ANRT Telecom (+212)", () => {
  test("correctly identifies IAM, Orange Maroc, and Inwi mobile prefixes", () => {
    const iam1 = resolvePhoneDetailed("0661234567");
    expect(iam1.valid).toBe(true);
    expect(iam1.kind).toBe("mobile");
    expect(iam1.operator?.id).toBe("iam");
    expect(iam1.e164).toBe("+212661234567");
    expect(iam1.whatsappUrl).toBe("https://wa.me/212661234567");
    expect(iam1.portabilityNote).toContain("MNP");

    const iam7 = resolvePhoneDetailed("+212 7 61 11 22 33");
    expect(iam7.operator?.id).toBe("iam");

    const orange1 = resolvePhoneDetailed("0663123456");
    expect(orange1.operator?.id).toBe("orange");
    const orange2 = resolvePhoneDetailed("00212708123456");
    expect(orange2.operator?.id).toBe("orange");
    const orange3 = resolvePhoneDetailed("0770123456");
    expect(orange3.operator?.id).toBe("orange");

    const inwi1 = resolvePhoneDetailed("0600123456");
    expect(inwi1.operator?.id).toBe("inwi");
    const inwi2 = resolvePhoneDetailed("0630123456");
    expect(inwi2.operator?.id).toBe("inwi");
    const inwi3 = resolvePhoneDetailed("0700123456");
    expect(inwi3.operator?.id).toBe("inwi");
    const inwi4 = resolvePhoneDetailed("0777123456");
    expect(inwi4.operator?.id).toBe("inwi");
  });

  test("resolves 9-digit NSN, landlines (05xx), and special/toll-free (08xx)", () => {
    expect(resolvePhoneDetailed("661234567").operator?.id).toBe("iam");

    const casaIam = resolvePhoneDetailed("0522201122");
    expect(casaIam.valid).toBe(true);
    expect(casaIam.kind).toBe("landline");
    expect(casaIam.operator?.id).toBe("iam");
    expect(casaIam.areaHint.toLowerCase()).toContain("casablanca");

    const rabatIam = resolvePhoneDetailed("0537123456");
    expect(rabatIam.areaHint.toLowerCase()).toContain("rabat");

    const orangeFixed = resolvePhoneDetailed("0520123456");
    expect(orangeFixed.operator?.id).toBe("orange");

    const inwiFixed = resolvePhoneDetailed("0526123456");
    expect(inwiFixed.operator?.id).toBe("inwi");

    const tollFree = resolvePhoneDetailed("0800001234");
    expect(tollFree.valid).toBe(true);
    expect(tollFree.kind).toBe("toll_free");
    expect(tollFree.whatsappUrl).toBeNull();

    const eco = resolvePhoneDetailed("0801008100");
    expect(eco.valid).toBe(true);
    expect(eco.kind).toBe("special_rate");

    expect(resolvePhoneDetailed("123").valid).toBe(false);
    expect(resolvePhoneDetailed("0912345678").valid).toBe(false);
  });

  test("resolves emergency & telecom short codes + USSD/APN profiles", () => {
    expect(MOROCCO_SHORT_CODES.length).toBeGreaterThanOrEqual(12);
    const police = resolvePhoneDetailed("19");
    expect(police.valid).toBe(true);
    expect(police.kind).toBe("short_code");
    expect(police.shortCodeInfo?.category).toBe("police");

    const adm = resolvePhoneDetailed("5050");
    expect(adm.shortCodeInfo?.labelEn).toContain("ADM");

    expect(MOROCCO_OPERATOR_USSD.length).toBe(18);
    expect(getOperatorUssd("iam").some((u) => u.code === "#580#")).toBe(true);
    expect(getOperatorUssd("orange").some((u) => u.code === "#555#")).toBe(true);
    expect(getOperatorUssd("inwi").some((u) => u.code === "*120#")).toBe(true);

    expect(MOROCCO_OPERATOR_APN.length).toBe(3);
    expect(getOperatorApn("iam")?.apn).toBe("www.iamgprs1.ma");
    expect(getOperatorApn("orange")?.apn).toBe("internet.orange.ma");
    expect(getOperatorApn("inwi")?.apn).toBe("www.inwi.ma");
  });
});

describe("@kharta/ma-directory — Plates, CNIE, Tribunals & Infrastructure", () => {
  test("covers vehicle registration codes 1..89 and decodes civil + reversed + special plates", () => {
    expect(MOROCCO_PLATE_CODES.length).toBeGreaterThanOrEqual(85);
    expect(lookupPlatePrefecture(1)?.cityFr).toBe("Rabat");
    expect(lookupPlatePrefecture(6)?.cityFr).toContain("Casablanca");
    expect(lookupPlatePrefecture(26)?.cityFr).toContain("Marrakech");
    expect(lookupPlatePrefecture(40)?.cityFr).toContain("Tanger");
    expect(lookupPlatePrefecture(70)?.cityFr).toContain("Dakhla");

    const civil = decodeMoroccanPlate("12345-أ-26");
    expect(civil.valid).toBe(true);
    expect(civil.kind).toBe("civil");
    expect(civil.prefectureCode).toBe(26);
    expect(civil.formatted).toBe("12345 | أ | 26");

    const latPlate = decodeMoroccanPlate("4821 | B | 6");
    expect(latPlate.valid).toBe(true);
    expect(latPlate.prefectureCode).toBe(6);
    expect(latPlate.seriesLetter).toBe("ب");

    const reversed = decodeMoroccanPlate("40-أ-98765");
    expect(reversed.valid).toBe(true);
    expect(reversed.prefectureCode).toBe(40);
    expect(reversed.serialNumber).toBe("98765");

    const ww = decodeMoroccanPlate("WW 98421");
    expect(ww.valid).toBe(true);
    expect(ww.kind).toBe("special");
    expect(ww.specialInfo?.code).toBe("WW");

    const cd = decodeMoroccanPlate("CD 12-4");
    expect(cd.valid).toBe(true);
    expect(cd.specialInfo?.code).toBe("CD");

    expect(decodeMoroccanPlate("NOT-A-PLATE").valid).toBe(false);
    expect(decodeMoroccanPlate("").valid).toBe(false);
  });

  test("resolves CNIE issuing prefixes and RC tribunals", () => {
    expect(MOROCCO_CIN_SERIES.length).toBeGreaterThanOrEqual(100);
    expect(lookupCinSeries("BE123456")?.cityFr).toContain("Casablanca");
    expect(lookupCinSeries("AB99112")?.cityFr).toBe("Salé");
    expect(lookupCinSeries("OD4421")?.cityFr).toContain("Dakhla");
    expect(lookupCinSeries("12345")).toBeNull();

    expect(MOROCCO_RC_COURTS.length).toBe(31);
    expect(findTribunalsByCity("Casablanca")[0]?.courtType).toBe("commerce");
    expect(OFFICIAL_MOROCCO_PORTALS.some((p) => p.url.includes("directinfo.ma"))).toBe(true);
  });

  test("indexes airports, ports, rail stations, public entities, industrial zones, CRIs & city profiles", () => {
    expect(MOROCCO_AIRPORTS.length).toBe(19);
    expect(MOROCCO_PORTS.length).toBe(11);
    expect(MOROCCO_RAIL_STATIONS.length).toBe(19);
    expect(MOROCCO_PUBLIC_ENTITIES.length).toBeGreaterThanOrEqual(40);
    expect(MOROCCO_INDUSTRIAL_ZONES.length).toBe(25);
    expect(MOROCCO_REGIONAL_CRIS.length).toBe(12);
    expect(MOROCCO_CITY_PROFILES.length).toBeGreaterThanOrEqual(35);

    expect(findIndustrialZones("Midparc").some((z) => z.freeZone)).toBe(true);
    expect(findIndustrialZones("Tanger").length).toBeGreaterThanOrEqual(3);

    expect(searchDirectory("CMN").airports[0]?.iata).toBe("CMN");
    expect(searchDirectory("MAPTM").ports[0]?.unlocode).toBe("MAPTM");
    expect(searchDirectory("UM5").entities[0]?.acronym).toBe("UM5");
    expect(searchDirectory("Midparc").zones[0]?.id).toBe("midparc");
    expect(searchDirectory("Attijari").banks[0]?.code).toBe("007");
    expect(searchDirectory("   ").total).toBe(0);
  });
});
