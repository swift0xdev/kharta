import { describe, expect, test } from "bun:test";
import { buildIce, buildRib } from "@kharta/ma-standards";
import { buildRegionalSummaryPdf, renderMoroccanInvoiceHtml } from "@kharta/rtl-pdf";

describe("@kharta/rtl-pdf — Moroccan BiDi invoice HTML & vector PDF 1.4", () => {
  test("renders print-exact BiDi Arabic/French invoice with legal French wording & validated IDs", () => {
    const html = renderMoroccanInvoiceHtml({
      kind: "facture",
      number: "FA-2026-0042",
      issueDate: "2026-12-20",
      seller: {
        name: "0xswift Engineering",
        nameAr: "سويفت للهندسة",
        address: "Casablanca",
        city: "Casablanca",
        ice: buildIce("003976749", "0000"),
        ifNumber: "12345678",
        rc: "554321",
        rib: buildRib("007", "810", "0000123456789234"),
      },
      buyer: {
        name: "Atlas Tech SARL",
        nameAr: "أطلس تيك",
        address: "Rabat Agdal",
        city: "Rabat",
        ice: buildIce("001122334", "0000"),
      },
      lines: [
        { description: "Systems Architecture", descriptionAr: "هندسة الأنظمة", quantity: 1, unitPriceHtMad: 10000, tvaRate: 20 },
      ],
    });
    expect(html).toContain("FACTURE · فاتورة");
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("douze mille dirhams");
    expect(html).toContain("Attijariwafa Bank");
    expect(html).toContain("12000.00 MAD");
  });

  test("generates structurally valid binary PDF 1.4 with xref table and EOF marker", () => {
    const pdfBytes = buildRegionalSummaryPdf("Morocco RGPH 2024", [
      { code: "06", name: "Casablanca-Settat", value: "7,688,967" },
      { code: "12", name: "Dakhla-Oued Ed-Dahab", value: "219,965" },
    ]);
    const text = Buffer.from(pdfBytes).toString("latin1");
    expect(text.startsWith("%PDF-1.4\n")).toBe(true);
    expect(text).toContain("xref\n");
    expect(text).toContain("startxref\n");
    expect(text.trimEnd().endsWith("%%EOF")).toBe(true);
    expect(text).toContain("Casablanca-Settat");
  });
});
