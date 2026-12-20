import { describe, expect, test } from "bun:test";
import { loadGazetteer } from "../packages/data/src/index.js";
import {
  arabicToArabizi,
  arabiziMatch,
  arabiziToArabic,
  classifyCodIntent,
  detectMoroccanLanguage,
  editDistance,
  lookupDarijaTerm,
  MOROCCO_CITY_LEXICON,
  normalizeArabic,
  parseMoroccanAddress,
  phoneticSkeleton,
  tifinaghToLatin,
} from "../packages/nlp-darija/src/index.js";

describe("@kharta/nlp-darija", () => {
  test("every city lexicon entry maps to a verified HCP 2024 gazetteer commune code", async () => {
    const gaz = await loadGazetteer();
    const codes = new Set(gaz.map((g) => g.code));
    for (const city of MOROCCO_CITY_LEXICON) {
      expect(codes.has(city.code)).toBe(true);
    }
  });

  test("transliterates Arabizi <-> Arabic and Tifinagh -> Latin", () => {
    expect(arabiziToArabic("salam khoya wakha")).toContain("سلام");
    expect(arabiziToArabic("bchhal livraison")).toContain("بشحال");
    expect(arabicToArabizi("السلام عليكم، شحال الثمن؟")).toContain("chhal");
    expect(tifinaghToLatin("ⴰⵏⴼⴰ")).toBe("anfa");
    expect(tifinaghToLatin("ⴰⴳⴰⴷⵉⵔ")).toBe("agadir");
    expect(tifinaghToLatin("ⴼⴰⵙ")).toBe("fas");
    expect(tifinaghToLatin("ⵜⴰⵣⴰ")).toBe("taza");
    expect(normalizeArabic("إِفْرَانُ")).toBe("افران");
  });

  test("phonetic skeleton collapses multi-script Moroccan place names", () => {
    expect(arabiziMatch("Casablanca", "casablanka")).toBe(true);
    expect(arabiziMatch("da5la", "Dakhla")).toBe(true);
    expect(arabiziMatch("l3youn", "Laâyoune")).toBe(true);
    expect(arabiziMatch("Marrakech", "ⵎⵕⵕⴰⴽⵛ")).toBe(true);
    expect(phoneticSkeleton("khemisset")).toBe(phoneticSkeleton("5misat"));
    expect(editDistance("casa", "kaza")).toBe(2);
    expect(lookupDarijaTerm("wakha")?.fr).toBe("d'accord");
  });

  test("detects Moroccan language scripts and code-switching", () => {
    expect(detectMoroccanLanguage("salam khoya 3afak bghit chhal").primary).toBe("darija-latin");
    expect(detectMoroccanLanguage("بغيت نكونفيرمي الكوموند ديالي دابا").primary).toBe("darija-arabic");
    expect(detectMoroccanLanguage("Bonjour je voudrais confirmer ma commande svp").primary).toBe("french");
    expect(detectMoroccanLanguage("ⵎⵕⵕⴰⴽⵛ ⴰⴳⴰⴷⵉⵔ ⴼⴰⵙ").primary).toBe("tifinagh");
    const cs = detectMoroccanLanguage("bonjour khoya عافاك livraison demain");
    expect(cs.isCodeSwitched).toBe(true);
    expect(cs.primary).toBe("code-switched");
  });

  test("parses messy FR, Arabizi, and Arabic Moroccan addresses", () => {
    const fr = parseMoroccanAddress("Appt 12, Etage 3, Imm 45, Bd Mohammed V, Hay Maarif, 20250 Casablanca 0661234567");
    expect(fr.apartment).toBe("12");
    expect(fr.floor).toBe("3");
    expect(fr.building).toBe("45");
    expect(fr.city).toBe("Casablanca");
    expect(fr.communeCode).toBe("06.141.01.0");
    expect(fr.postcode).toBe("20250");
    expect(fr.phone).toBe("0661234567");
    expect(fr.confidence).toBeGreaterThanOrEqual(0.9);

    const ar = parseMoroccanAddress("شقة 4 الطابق 2 عمارة 18 شارع الحسن الثاني حي أكدال الرباط 10000");
    expect(ar.apartment).toBe("4");
    expect(ar.floor).toBe("2");
    expect(ar.building).toBe("18");
    expect(ar.city).toBe("Rabat");
    expect(ar.communeCode).toBe("04.421.01.0");

    const mismatch = parseMoroccanAddress("Bd Anfa, 40000 Casablanca");
    expect(mismatch.warnings).toContain("postcode_city_prefix_mismatch");

    const inferred = parseMoroccanAddress("Rue 14, 73000");
    expect(inferred.city).toBe("Dakhla");
    expect(inferred.warnings).toContain("city_inferred_from_postcode");
  });

  test("classifies COD e-commerce intents and extracts slots", () => {
    const c1 = classifyCodIntent("salam khoya wakha konfirmi 2 hbat b 299 dh l casa ghda l3chiya 0661234567");
    expect(c1.intent).toBe("confirm");
    expect(c1.slots.quantity).toBe(2);
    expect(c1.slots.amountMad).toBe(299);
    expect(c1.slots.city).toBe("Casablanca");
    expect(c1.slots.timeHint).toBe("tomorrow");
    expect(c1.slots.timeWindow).toBe("afternoon");
    expect(c1.slots.phone).toBe("0661234567");

    expect(classifyCodIntent("smahli annuli commande mabghitch daba").intent).toBe("cancel");
    expect(classifyCodIntent("bchhal livraison l tanger?").intent).toBe("price_inquiry");
    expect(classifyCodIntent("mawsalnich lcolis t3attel bezaf").intent).toBe("delivery_status");
    expect(classifyCodIntent("lproduit ja khaser w mkhsour").intent).toBe("complaint");
    expect(classifyCodIntent("bghit retour w remboursement").intent).toBe("return_refund");
    expect(classifyCodIntent("عافاك بدل العنوان لحي أكدال").intent).toBe("address_change");
    expect(classifyCodIntent("salam").intent).toBe("greeting");
  });
});
