import { describe, expect, test } from "bun:test";
import {
  BAM_QUOTED_CURRENCIES,
  INTERNATIONAL_DIAL_CODES,
  MOROCCO_ACRONYMS,
  MOROCCO_CORPORATE_FORMS,
  MOROCCO_DIPLOMATIC_MISSIONS,
  MOROCCO_E_SERVICES,
  MOROCCO_HERITAGE_SITES,
  MOROCCO_HOSPITALS,
  MOROCCO_HS_CHAPTERS,
  MOROCCO_MINISTRIES,
  MOROCCO_POSTAL_SECTORS,
  MOROCCO_PUBLIC_HELPLINES,
  MOROCCO_RIB_LOCALITIES,
  findAcronym,
  findCorporateForm,
  findCurrencyRef,
  findEServices,
  findEmbassies,
  findHeritageSites,
  findHospitals,
  findHsChapter,
  findMinistries,
  findPostalSectors,
  lookupInternationalDialCode,
  lookupPostalSector,
  lookupRibLocality,
  searchDirectory,
} from "../packages/ma-directory/src/index.js";
import { omniLookup } from "../packages/intel-lookup/src/index.js";
import { buildRib } from "../packages/ma-standards/src/index.js";

describe("@kharta/ma-directory — Extended Registries (v0.6)", () => {
  test("resolves urban postal districts, quarters, and Arabic names", () => {
    expect(MOROCCO_POSTAL_SECTORS.length).toBeGreaterThanOrEqual(100);
    expect(lookupPostalSector("20060")?.districtFr).toContain("Maârif");
    expect(lookupPostalSector("10100")?.districtFr).toContain("Hay Riad");
    expect(lookupPostalSector("40000")?.districtFr).toContain("Guéliz");
    expect(lookupPostalSector("90020")?.districtFr).toContain("Malabata");
    expect(findPostalSectors("Anfa").length).toBeGreaterThanOrEqual(2);
    expect(findPostalSectors("المعاريف").length).toBeGreaterThanOrEqual(1);
  });

  test("resolves Moroccan corporate legal forms and fiscal/legal acronyms", () => {
    expect(MOROCCO_CORPORATE_FORMS.length).toBeGreaterThanOrEqual(9);
    expect(findCorporateForm("SARL AU")[0]?.law).toBe("Loi 5-96");
    expect(findCorporateForm("SAS")[0]?.law).toContain("19-20");
    expect(findCorporateForm("AE")[0]?.defaultTax).toContain("0.5%");

    expect(MOROCCO_ACRONYMS.length).toBeGreaterThanOrEqual(24);
    expect(findAcronym("CNDP")[0]?.portalUrl).toContain("cndp.ma");
    expect(findAcronym("ICE")[0]?.fullFr).toContain("Identifiant Commun");
    expect(findAcronym("MNP")[0]?.category).toBe("telecom");
  });

  test("resolves e-services, CHUs, ministries, embassies, UNESCO heritage, FX & HS chapters", () => {
    expect(MOROCCO_E_SERVICES.length).toBeGreaterThanOrEqual(16);
    expect(findEServices("Watiqa")[0]?.url).toContain("watiqa.ma");
    expect(findEServices("Massar")[0]?.category).toBe("education");

    expect(MOROCCO_HOSPITALS.length).toBeGreaterThanOrEqual(10);
    expect(findHospitals("Ibn Rochd")[0]?.city).toBe("Casablanca");

    expect(MOROCCO_MINISTRIES.length).toBe(16);
    expect(findMinistries("Santé")[0]?.website).toContain("sante.gov.ma");

    expect(MOROCCO_DIPLOMATIC_MISSIONS.length).toBeGreaterThanOrEqual(15);
    expect(findEmbassies("France")[0]?.city).toBe("Rabat");

    expect(MOROCCO_HERITAGE_SITES.length).toBeGreaterThanOrEqual(14);
    expect(findHeritageSites("unesco").length).toBe(9);
    expect(findHeritageSites("Hassan II")[0]?.city).toBe("Casablanca");

    expect(BAM_QUOTED_CURRENCIES.length).toBeGreaterThanOrEqual(12);
    expect(findCurrencyRef("EUR")[0]?.notes).toContain("60%");

    expect(MOROCCO_HS_CHAPTERS.length).toBeGreaterThanOrEqual(12);
    expect(findHsChapter("HS 85")[0]?.regulatoryHint).toContain("ANRT");

    expect(MOROCCO_PUBLIC_HELPLINES.length).toBeGreaterThanOrEqual(10);
  });

  test("resolves BAM RIB locality codes and international MRE dialing codes", () => {
    expect(MOROCCO_RIB_LOCALITIES.length).toBeGreaterThanOrEqual(40);
    expect(lookupRibLocality("780")?.cityFr).toBe("Casablanca");
    expect(lookupRibLocality("810")?.cityFr).toBe("Rabat");
    expect(lookupRibLocality("450")?.cityFr).toBe("Marrakech");
    expect(lookupRibLocality("640")?.cityFr).toBe("Tanger");

    expect(INTERNATIONAL_DIAL_CODES.length).toBeGreaterThanOrEqual(20);
    expect(lookupInternationalDialCode("+33612345678")?.entry.country).toBe("France");
    expect(lookupInternationalDialCode("0034612345678")?.entry.country).toBe("Spain");
    expect(lookupInternationalDialCode("+971501234567")?.entry.country).toBe("United Arab Emirates");
    expect(lookupInternationalDialCode("+212661234567")).toBeNull();
  });

  test("omniLookup wires all extended registries end-to-end", () => {
    expect(omniLookup("20060").cards[0]?.badge).toBe("DISTRICT HIT");
    expect(omniLookup("20060").cards[0]?.title).toContain("Maârif");

    expect(omniLookup("+33612345678").detectedKind).toBe("foreign_phone");
    expect(omniLookup("+33612345678").cards[0]?.title).toContain("France");

    const ribCasa = buildRib("007", "780", "1234567890123456");
    const ribCard = omniLookup(ribCasa).cards[0]!;
    expect(ribCard.fields.some((f) => f.label === "City / Branch Code" && f.value.includes("Casablanca"))).toBe(true);

    expect(omniLookup("SARL AU").cards.some((c) => c.title.includes("SARL AU"))).toBe(true);
    expect(omniLookup("Watiqa").cards.some((c) => c.title.includes("Watiqa"))).toBe(true);
    expect(omniLookup("UNESCO").cards.length).toBeGreaterThanOrEqual(3);
    expect(omniLookup("EUR").cards.some((c) => c.badge === "BAM FX REF")).toBe(true);
    expect(omniLookup("HS 85").cards.some((c) => c.title.includes("Chapter 85"))).toBe(true);

    const hits = searchDirectory("Rabat");
    expect(hits.ministries.length).toBeGreaterThanOrEqual(1);
    expect(hits.total).toBeGreaterThanOrEqual(8);
  });
});
