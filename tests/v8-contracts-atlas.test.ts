import { describe, expect, test } from "bun:test";
import {
  renderB2bServiceContractHtml,
  renderCdiContractHtml,
  renderNdaContractHtml,
  renderRentalLeaseContractHtml,
} from "../packages/tax-law-ma/src/index.js";
import { MOROCCO_CITY_ATLAS, findCityAtlasProfile } from "../packages/ma-open-data/src/index.js";
import {
  foldLatinDiacritics,
  fuzzySimilarity,
  levenshteinDistance,
  normalizeArabicText,
  rankFuzzyMatches,
  scoreMessageSpamSignals,
  tokenizeMoroccanText,
} from "../packages/darija-corpus/src/index.js";

describe("Kharta v0.8 Contracts, City Atlas & Script Tools", () => {
  test("XSS-safe Moroccan legal contract HTML templates", () => {
    const cdi = renderCdiContractHtml({
      companyName: "Atlas Tech SARL",
      companyIce: "000000000000000",
      companyCity: "Casablanca",
      managerName: "Demo Manager",
      employeeName: "<script>x</script>",
      employeeCinMasked: "BE****56",
      jobTitle: "Staff Engineer",
      startDateIso: "2026-01-02",
      grossMonthlyMad: 18000,
      issueDateIso: "2026-01-02",
    });
    expect(cdi).toContain("CONTRAT DE TRAVAIL");
    expect(cdi).not.toContain("<script>x</script>");
    expect(cdi).toContain("&lt;script&gt;x&lt;/script&gt;");

    const b2b = renderB2bServiceContractHtml({
      clientName: "Client SA", clientIce: "000", providerName: "Dev AE", providerIceOrAe: "AE-123",
      city: "Rabat", scopeSummary: "API Integration", totalAmountHtMad: 25000, vatApplicable: false,
      durationLabel: "6 weeks", issueDateIso: "2026-01-05",
    });
    expect(b2b).toContain("PRESTATION DE SERVICES B2B");

    const lease = renderRentalLeaseContractHtml({
      landlordName: "Owner", tenantName: "Tenant", propertyAddress: "Agdal", city: "Rabat",
      monthlyRentMad: 6500, startDateIso: "2026-02-01", issueDateIso: "2026-01-15",
    });
    expect(lease).toContain("13000.00 MAD");

    const nda = renderNdaContractHtml({
      disclosingParty: "Co A", receivingParty: "Co B", city: "Tanger",
      purpose: "Pilot Evaluation", issueDateIso: "2026-01-10",
    });
    expect(nda).toContain("ACCORD DE CONFIDENTIALITÉ");
  });

  test("city atlas profiles cover all 12 regions Tanger -> Lagouira", () => {
    expect(MOROCCO_CITY_ATLAS.length).toBe(32);
    const regions = new Set(MOROCCO_CITY_ATLAS.map((c) => c.regionCode));
    expect(regions.size).toBe(12);
    expect(findCityAtlasProfile("73000")[0]?.slug).toBe("dakhla");
    expect(findCityAtlasProfile("ⵎⵕⵕⴰⴽⵛ")[0]?.slug).toBe("marrakech");
  });

  test("Arabic normalization, Levenshtein fuzzy matcher & spam guard", () => {
    expect(normalizeArabicText("إِكْـدَالَة")).toBe("اكداله");
    expect(foldLatinDiacritics("Tétouan — Béni-Mellal")).toBe("tetouan beni mellal");
    expect(levenshteinDistance("casa", "kasa")).toBe(1);
    expect(fuzzySimilarity("marrakech", "marakech")).toBeGreaterThan(0.8);
    expect(rankFuzzyMatches("casablnca", ["Rabat", "Casablanca", "Tanger"], 1)[0]?.candidate).toBe("Casablanca");
    expect(tokenizeMoroccanText("salam, casa! 0661234567").length).toBe(3);

    const spam = scoreMessageSpamSignals("CLICK https://bit.ly/xxx 000000 AAAAAAAAAAAAAA");
    expect(spam.isSuspicious).toBe(true);
    const clean = scoreMessageSpamSignals("salam khoya wakha confirm");
    expect(clean.isSuspicious).toBe(false);
  });
});
