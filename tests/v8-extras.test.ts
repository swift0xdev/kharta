import { describe, expect, test } from "bun:test";
import {
  MOROCCO_DIGITAL_PORTALS,
  MOROCCO_KEY_POSTCODES,
  findPostalZone,
} from "../packages/ma-open-data/src/index.js";
import {
  MOROCCO_PCGE_ACCOUNTS,
  buildSalesInvoiceJournal,
  findPcgeAccount,
  validatePcgeJournal,
} from "../packages/tax-law-ma/src/index.js";
import {
  MOROCCO_URBAN_STATIONS_DETAIL,
  findUrbanStation,
} from "../packages/transport-ma/src/index.js";
import {
  buildIdwGrid,
  computeLocationQuotient,
  computeSpatialDistribution,
  interpolateIdw,
  runSpatialKMeans,
} from "../packages/geo-sim/src/index.js";
import { FULL_DARIJA_LEXICON } from "../packages/darija-corpus/src/index.js";
import { paginateRows, renderSortableTableHtml, rowsToCsvSafe } from "../packages/ui-kit/src/index.js";

describe("Kharta v0.8 Reference Standards & Analytics Extras", () => {
  test("PCGE accounting classes 1..8 and double-entry invoice balance", () => {
    expect(MOROCCO_PCGE_ACCOUNTS.length).toBeGreaterThanOrEqual(65);
    expect(findPcgeAccount("5141").length).toBe(1);
    const inv = buildSalesInvoiceJournal(10_000, 20);
    const rep = validatePcgeJournal(inv);
    expect(rep.balanced).toBe(true);
    expect(rep.totalDebitMad).toBe(12_000);
    expect(rep.totalCreditMad).toBe(12_000);
    expect(rep.unknownCodes.length).toBe(0);
    expect(rep.totalRevenueMad).toBe(10_000);
  });

  test("postcodes, digital portals & urban transit stations", () => {
    expect(MOROCCO_KEY_POSTCODES.length).toBeGreaterThanOrEqual(65);
    expect(findPostalZone("20060")[0]?.district).toContain("Maârif");
    expect(MOROCCO_DIGITAL_PORTALS.length).toBeGreaterThanOrEqual(10);
    expect(MOROCCO_URBAN_STATIONS_DETAIL.length).toBeGreaterThanOrEqual(8);
    expect(findUrbanStation("Agdal").length).toBeGreaterThanOrEqual(1);
  });

  test("IDW interpolation, Location Quotient, spatial distribution & K-Means++", () => {
    const samples = [
      { lon: -7.59, lat: 33.57, value: 100 },
      { lon: -6.85, lat: 34.02, value: 200 },
      { lon: -5.83, lat: 35.76, value: 50 },
    ];
    expect(interpolateIdw(-7.59, 33.57, samples)).toBe(100);
    expect(buildIdwGrid(samples, [-8, 33, -5, 36], 5, 5).length).toBe(25);
    expect(computeLocationQuotient(200, 1000, 1000, 10000).interpretation).toBe("specialized");
    expect(computeSpatialDistribution(samples).stdDistanceKm).toBeGreaterThan(20);
    const km = runSpatialKMeans(
      samples.map((s, i) => ({ id: `p${i}`, lon: s.lon, lat: s.lat })),
      2
    );
    expect(km.length).toBe(2);
    expect(km.reduce((a, c) => a + c.memberIds.length, 0)).toBe(3);
  });

  test("Darija lexicon exceeds 650 entries and UI kit table/CSV helpers are safe", () => {
    expect(FULL_DARIJA_LEXICON.length).toBeGreaterThan(600);
    const rows = [{ city: "Casablanca", pop: 3218036 }, { city: "=CMD()", pop: 10 }];
    const html = renderSortableTableHtml(rows, [{ key: "city", label: "City" }, { key: "pop", label: "Pop", align: "right" }], { sortKey: "pop", sortDir: "desc" });
    expect(html).toContain("<table");
    expect(html).toContain("Casablanca");
    const page = paginateRows(rows, 1, 1);
    expect(page.totalPages).toBe(2);
    expect(page.hasNext).toBe(true);
    expect(rowsToCsvSafe(rows)).toContain("'=CMD()");
  });
});
