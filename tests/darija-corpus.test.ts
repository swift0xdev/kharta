import { describe, expect, test } from "bun:test";
import {
  DARIJA_CORE_VERBS,
  DARIJA_CORPUS_LEXICON,
  EXTENDED_TOPONYM_ROOTS,
  FULL_DARIJA_LEXICON,
  MOROCCAN_PROVERBS,
  analyzeToponymEtymology,
  conjugateDarijaVerb,
  deduplicateAddresses,
  latinToTifinaghIrcam,
  lookupExtendedToponym,
  madToRial,
  mergeCodConversationTurns,
  negateDarijaPhrase,
  normalizeAddressCanonical,
  parseMoroccanMoneyPhrase,
  rialToMad,
  scoreCodOrderMessage,
  searchDarijaCorpus,
  searchFullDarijaLexicon,
  searchMoroccanProverbs,
  stripDarijaSuffix,
  tifinaghToArabicApprox,
  tifinaghToLatinIrcam,
} from "../packages/darija-corpus/src/index.js";

describe("@kharta/darija-corpus v0.8", () => {
  test("expanded trilingual lexicon covers all regional dialects", () => {
    expect(FULL_DARIJA_LEXICON.length).toBeGreaterThan(DARIJA_CORPUS_LEXICON.length + 300);
    for (const region of ["national", "shamal", "oriental", "souss", "sahara", "central"] as const) {
      expect(searchFullDarijaLexicon("", { region }).length).toBeGreaterThan(0);
    }
    expect(searchDarijaCorpus("salam").length).toBeGreaterThanOrEqual(1);
    expect(searchFullDarijaLexicon("livraison").length).toBeGreaterThanOrEqual(1);
  });

  test("verb conjugator, negation & suffix stripper work accurately", () => {
    expect(DARIJA_CORE_VERBS.length).toBeGreaterThanOrEqual(45);
    expect(conjugateDarijaVerb("mcha", "ana", "present")).toBe("kanmchi");
    expect(conjugateDarijaVerb("mcha", "howa", "future")).toBe("ghadi ymchi");
    expect(conjugateDarijaVerb("mcha", "ana", "past", true)).toBe("ma mchatch");
    expect(negateDarijaPhrase("kanbghi")).toBe("ma kanbghich");
    expect(stripDarijaSuffix("ktabdyali")).toBe("ktab");
  });

  test("rial <-> MAD conversions & money phrases", () => {
    expect(rialToMad(2000)).toBe(100);
    expect(madToRial(150)).toBe(3000);
    expect(parseMoroccanMoneyPhrase("4000 rial")).not.toBeNull();
  });

  test("IRCAM Tifinagh <-> Latin <-> Arabic & toponym etymology", () => {
    const tf = latinToTifinaghIrcam("marrakech");
    expect(tf.length).toBeGreaterThan(3);
    expect(tifinaghToLatinIrcam("ⵎⵕⵕⴰⴽⵛ").length).toBeGreaterThan(3);
    expect(tifinaghToArabicApprox("ⴰⴳⴰⴷⵉⵔ").length).toBeGreaterThan(2);

    expect(analyzeToponymEtymology("Tizi n'Test").length).toBeGreaterThan(0);
    expect(EXTENDED_TOPONYM_ROOTS.length).toBeGreaterThanOrEqual(50);
    expect(lookupExtendedToponym("Ifrane").length).toBeGreaterThanOrEqual(1);
  });

  test("address deduplicator clusters bilingual variants", () => {
    expect(normalizeAddressCanonical("M3arif Casa")).toContain("maarif");
    const clusters = deduplicateAddresses([
      { id: "a1", rawAddress: "Maarif Casablanca" },
      { id: "a2", rawAddress: "M3arif Casa" },
      { id: "a3", rawAddress: "Agdal Rabat" },
      { id: "a4", rawAddress: "Hay Agdal Rabat" },
    ]);
    expect(clusters.length).toBeLessThanOrEqual(3);
  });

  test("COD risk scorer, multi-turn dialog & Moroccan proverbs", () => {
    const hi = scoreCodOrderMessage("salam bghit nannuli commande");
    const lo = scoreCodOrderMessage("wakha safi confirm sift lya");
    expect(hi.riskScore).toBeGreaterThan(lo.riskScore);
    const merged = mergeCodConversationTurns([
      "salam bghit 2 pieces",
      "adresse Maarif Casa 0661234567",
    ]);
    expect(merged.turnCount).toBe(2);
    expect(MOROCCAN_PROVERBS.length).toBeGreaterThanOrEqual(20);
    expect(searchMoroccanProverbs("patience").length).toBeGreaterThanOrEqual(1);
  });
});
