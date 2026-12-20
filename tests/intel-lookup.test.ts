import { describe, expect, test } from "bun:test";
import { buildIce, buildRib, ribToIban } from "../packages/ma-standards/src/index.js";
import {
  batchOmniLookup,
  classifyInput,
  detectMerchichZone,
  formatBatchIntelCsv,
  formatDms,
  formatIntelAscii,
  formatIntelHtmlReport,
  formatIntelMarkdown,
  normalizeDigits,
  normalizeMoroccoCoordPair,
  omniLookup,
  scanTextIntelligence,
} from "../packages/intel-lookup/src/index.js";

describe("@kharta/intel-lookup — Classification & Digit Normalization", () => {
  test("normalizes Arabic-Indic and Eastern Arabic digits", () => {
    expect(normalizeDigits("٠٦٦١٢٣٤٥٦٧")).toBe("0661234567");
    expect(normalizeDigits("۴۰۰۰۰")).toBe("40000");
  });

  test("classifies all supported Moroccan identifier kinds", () => {
    const validRib = buildRib("007", "810", "0000123456789234");
    const validIban = ribToIban(validRib);
    const validIce = buildIce("003976749", "0000");

    expect(classifyInput("0661234567").kind).toBe("phone");
    expect(classifyInput("+212 7 00 12 34 56").kind).toBe("phone");
    expect(classifyInput("19").kind).toBe("short_code");
    expect(classifyInput("5050").kind).toBe("short_code");
    expect(classifyInput(validRib).kind).toBe("rib");
    expect(classifyInput(validIban).kind).toBe("iban");
    expect(classifyInput(validIce).kind).toBe("ice");
    expect(classifyInput("BE123456").kind).toBe("cin");
    expect(classifyInput("12345-أ-26").kind).toBe("plate");
    expect(classifyInput("WW 98421").kind).toBe("plate");
    expect(classifyInput("40000").kind).toBe("postcode");
    expect(classifyInput("33.5731, -7.5898").kind).toBe("coords");
    expect(classifyInput("hello@company.ma").kind).toBe("email");
    expect(classifyInput("CMN").kind).toBe("airport_iata");
    expect(classifyInput("12345678").kind).toBe("fiscal");
    expect(classifyInput("Attijari").kind).toBe("directory_query");
    expect(classifyInput("Salam 3afak confirmer commande Casablanca tel 0661234567 CIN BE123456").kind).toBe("mixed_text");
    expect(classifyInput("   ").kind).toBe("unknown");
  });
});

describe("@kharta/intel-lookup — Omni Lookup Rich Cards", () => {
  test("returns IAM, Orange, and Inwi enriched cards with APN, USSD & WhatsApp", () => {
    const iam = omniLookup("0661234567");
    expect(iam.detectedKind).toBe("phone");
    expect(iam.cards[0]?.badge).toBe("IAM");
    expect(iam.cards[0]?.fields.some((f) => f.label === "Mobile APN" && f.value === "www.iamgprs1.ma")).toBe(true);
    expect(iam.cards[0]?.links.some((l) => l.url.startsWith("https://wa.me/"))).toBe(true);

    const orange = omniLookup("0663123456");
    expect(orange.cards[0]?.badge).toBe("ORANGE");

    const inwi = omniLookup("0700123456");
    expect(inwi.cards[0]?.badge).toBe("INWI");
  });

  test("returns bank + SWIFT details for valid RIB and IBAN", () => {
    const rib = buildRib("230", "001", "1234567890123456");
    const rRes = omniLookup(rib);
    expect(rRes.cards[0]?.badge).toBe("RIB VALID");
    expect(rRes.cards[0]?.fields.some((f) => f.value === "CIHMMAMC")).toBe(true);

    const iban = ribToIban(rib);
    const iRes = omniLookup(iban);
    expect(iRes.cards[0]?.badge).toBe("IBAN VALID");
    expect(iRes.cards[0]?.title).toContain("CIH Bank");
  });

  test("ICE validation never fabricates company names and links DirectInfo & DGI", () => {
    const ice = buildIce("001234567", "0000");
    const res = omniLookup(ice);
    expect(res.detectedKind).toBe("ice");
    expect(res.cards[0]?.badge).toBe("ICE VALID");
    expect(res.cards[0]?.links.some((l) => l.url.includes("directinfo.ma"))).toBe(true);
    expect(res.cards[0]?.notes.join(" ")).toContain("NOT fabricate");
  });

  test("masks CIN and email by default per CNDP Loi 09-08", () => {
    const cinRes = omniLookup("BE123456");
    expect(cinRes.detectedKind).toBe("cin");
    expect(cinRes.maskedCount).toBe(1);
    expect(cinRes.cards[0]?.fields.find((f) => f.label.includes("Masked"))?.value).toBe("BE****56");
    expect(cinRes.cards[0]?.title).toContain("Casablanca");

    const emailRes = omniLookup("yassine@agency.gov.ma");
    expect(emailRes.cards[0]?.badge).toBe(".GOV.MA");
    expect(emailRes.cards[0]?.subtitle).toBe("ya***@agency.gov.ma");
  });

  test("decodes plates, postcodes, coords (incl. swapped lon/lat), airports, and zones", () => {
    const plate = omniLookup("12345-أ-26");
    expect(plate.cards[0]?.badge).toBe("CODE 26");
    expect(plate.cards[0]?.title).toContain("Marrakech");

    const pc = omniLookup("40000");
    expect(["POSTCODE OK", "DISTRICT HIT"]).toContain(pc.cards[0]?.badge);
    expect(pc.cards[0]?.title).toContain("40000");

    const swapped = normalizeMoroccoCoordPair(-7.5898, 33.5731);
    expect(swapped.swapped).toBe(true);
    expect(swapped.insideMorocco).toBe(true);
    expect(detectMerchichZone(33.5731).epsg).toBe(26191);
    expect(detectMerchichZone(31.6295).epsg).toBe(26192);
    expect(detectMerchichZone(27.1536).epsg).toBe(26194);
    expect(detectMerchichZone(23.7152).epsg).toBe(26195);
    expect(formatDms(33.5731, true)).toContain("N");

    const coords = omniLookup("-7.5898, 33.5731");
    expect(coords.cards[0]?.title).toContain("Casablanca");
    expect(coords.cards[0]?.fields.some((f) => f.label === "Nearest Airport" && f.value.startsWith("CMN"))).toBe(true);

    const ap = omniLookup("RAK");
    expect(ap.cards[0]?.badge).toBe("INTL AIRPORT");

    const zone = omniLookup("Midparc");
    expect(zone.cards[0]?.badge).toContain("FREE ZONE");
  });
});

describe("@kharta/intel-lookup — Text Scanner, Batch & Report Exporters", () => {
  test("extracts phones, plates, CIN, email, postcode, city, and COD intent from mixed message", () => {
    const msg = "Salam 3afak confirmer Marrakech cp 40000. Tel: 0661234567 aw 0700987654. Matricule: 12345-أ-26. Email: test@example.ma. CIN: BE123456.";
    const scan = scanTextIntelligence(msg);
    expect(scan.maskedCount).toBeGreaterThanOrEqual(4);
    expect(scan.privacySafeText).not.toContain("0661234567");
    expect(scan.privacySafeText).not.toContain("test@example.ma");
    expect(scan.cards.some((c) => c.kind === "phone" && c.badge === "IAM")).toBe(true);
    expect(scan.cards.some((c) => c.kind === "phone" && c.badge === "INWI")).toBe(true);
    expect(scan.cards.some((c) => c.kind === "plate")).toBe(true);
    expect(scan.cards.some((c) => c.kind === "postcode")).toBe(true);
    expect(scan.codIntent).toBe("confirm");
  });

  test("formats ASCII, Markdown, formula-safe CSV, and XSS-escaped HTML dossiers", () => {
    const res = omniLookup("0661234567");
    expect(formatIntelAscii(res)).toContain("IAM");
    expect(formatIntelMarkdown(res)).toContain("| Field | Value |");

    const html = formatIntelHtmlReport(omniLookup("<script>alert(1)</script>"));
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");

    const batch = batchOmniLookup(["0661234567", "=SUM(A1:A2)", "CMN"]);
    expect(batch.length).toBe(3);
    const csv = formatBatchIntelCsv(batch);
    expect(csv).toContain("'=SUM(A1:A2)");
  });
});
