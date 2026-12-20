import { describe, expect, test } from "bun:test";
import { loadRegions } from "@kharta/data";
import { buildRegionMetricMap, loadRegionsIntel } from "@kharta/data-intel";
import {
  buildZelligePatternDef,
  renderBivariateSvg,
  renderBubbleMapSvg,
  renderSmallMultiplesSvg,
} from "@kharta/renderer-svg";

describe("@kharta/renderer-svg v0.2 — Zellige rosettes, bivariate, bubble & posters", () => {
  test("generates 8/10/12-fold and hex-lattice Zellige SVG patterns", () => {
    for (const kind of ["8-fold", "10-fold", "12-fold", "hex-lattice"] as const) {
      const def = buildZelligePatternDef(`z-${kind}`, kind, "#d4af37", "#c1272d");
      expect(def).toContain(`<pattern id="z-${kind}"`);
      expect(def).toContain("</pattern>");
    }
  });

  test("renders bivariate, bubble cartogram, and 6-panel small-multiples poster SVGs", async () => {
    const [reg, intel] = await Promise.all([loadRegions(1), loadRegionsIntel()]);
    const xMap = buildRegionMetricMap(intel, "growthPct");
    const yMap = buildRegionMetricMap(intel, "businesses");

    const bi = renderBivariateSvg(reg, {
      xValues: xMap,
      yValues: yMap,
      xLabel: "Growth %",
      yLabel: "Businesses",
      palette: "zellige",
      title: "Morocco Bivariate Test",
    });
    expect(bi.startsWith("<svg ")).toBe(true);
    expect(bi).toContain('data-code="12"');

    const bubbles = reg.features.map((f) => ({
      coord: f.meta.centroid!,
      value: f.meta.population2024 ?? 0,
      label: f.meta.name.fr.split("-")[0]!,
    }));
    const bm = renderBubbleMapSvg(reg, bubbles, { title: "Population Bubbles" });
    expect(bm).toContain("<circle ");

    const poster = renderSmallMultiplesSvg(reg, [
      { title: "Growth", values: xMap, theme: "obsidian" },
      { title: "Businesses", values: yMap, theme: "zellige" },
      { title: "Darija", values: buildRegionMetricMap(intel, "darija"), theme: "atlas" },
      { title: "Tachelhit", values: buildRegionMetricMap(intel, "tachelhit"), theme: "sahara" },
    ], { cols: 2 });
    expect(poster).toContain("Growth");
    expect(poster).toContain("Tachelhit");
  });
});
