import { describe, expect, test } from "bun:test";
import {
  composeExecutiveDashboard,
  computeOlsRegression,
  createLinearScale,
  formatCompact,
  niceTicks,
  renderBarChart,
  renderDonutChart,
  renderLorenzCurve,
  renderMultiSeriesBarChart,
  renderPyramidChart,
  renderRadarChart,
  renderScatterChart,
  renderSparkline,
  renderWaterfallChart,
} from "../packages/charts/src/index.js";

describe("@kharta/charts", () => {
  test("scale, nice ticks, and compact formatter invariants", () => {
    const sc = createLinearScale([0, 100], [0, 500]);
    expect(sc(0)).toBe(0);
    expect(sc(50)).toBe(250);
    expect(sc(100)).toBe(500);
    const ticks = niceTicks(0, 93, 5);
    expect(ticks[0]).toBe(0);
    expect(ticks[ticks.length - 1]!).toBeGreaterThanOrEqual(93);
    expect(formatCompact(36_828_330)).toBe("36.83M");
    expect(formatCompact(14_200)).toBe("14.2k");
  });

  test("renders horizontal, vertical, grouped, and stacked bar SVGs", () => {
    const data = [
      { label: "Casa-Settat", value: 7688967 },
      { label: "Rabat-Salé", value: 5132639 },
      { label: "Dakhla <South>", value: 219965 },
    ];
    const h = renderBarChart(data, { title: "Pop 2024", orientation: "horizontal", sort: "desc", referenceLine: { value: 3000000, label: "Avg" } });
    expect(h).toContain("<svg");
    expect(h).toContain("Dakhla &lt;South&gt;");
    expect(h).toContain("Avg");

    const v = renderBarChart(data, { orientation: "vertical", theme: "fes" });
    expect(v).toContain("</svg>");

    const g = renderMultiSeriesBarChart(
      [{ label: "Casa", values: [40, 35, 25] }, { label: "Tanger", values: [30, 50, 20] }],
      { seriesNames: ["Commerce", "Industry", "Services"], mode: "grouped" }
    );
    expect(g).toContain("Industry");

    const st = renderMultiSeriesBarChart(
      [{ label: "Casa", values: [40, 35, 25] }],
      { seriesNames: ["A", "B", "C"], mode: "stacked", theme: "paper" }
    );
    expect(st).toContain("<rect");
  });

  test("renders pyramid, radar, waterfall, scatter/OLS, Lorenz, donut, sparkline", () => {
    const pyr = renderPyramidChart(
      [{ label: "0-14", left: 4500, right: 4300 }, { label: "15-59", left: 11000, right: 11200 }],
      { leftLabel: "Male", rightLabel: "Female", theme: "atlas" }
    );
    expect(pyr).toContain("Male");
    expect(pyr).toContain("Female");

    const rad = renderRadarChart(
      [{ name: "Casa", values: [100, 50, 90, 80] }, { name: "Dakhla", values: [10, 99, 25, 88] }],
      { axes: ["Pop", "Growth", "Jobs", "Water"], maxValues: [100, 100, 100, 100] }
    );
    expect(rad).toContain("<polygon");

    const wf = renderWaterfallChart([
      { label: "Revenue", value: 100000, kind: "total" },
      { label: "COGS", value: -35000 },
      { label: "Ads", value: -20000 },
      { label: "Net", value: 45000, kind: "total" },
    ]);
    expect(wf).toContain("100k");
    expect(wf).toContain("-35k");

    const pts = [{ x: 1, y: 3 }, { x: 2, y: 5 }, { x: 3, y: 7 }, { x: 4, y: 9 }];
    const reg = computeOlsRegression(pts);
    expect(reg.slope).toBeCloseTo(2, 6);
    expect(reg.intercept).toBeCloseTo(1, 6);
    expect(reg.r2).toBeCloseTo(1, 6);

    const sc = renderScatterChart(pts, { xLabel: "X", yLabel: "Y", showLabels: true });
    expect(sc).toContain("R² = 1.000");

    const lz = renderLorenzCurve([10, 10, 10, 10]);
    expect(lz).toContain("Gini = 0.000");

    const dn = renderDonutChart([{ label: "Commerce", value: 55 }, { label: "Services", value: 45 }], { centerLabel: "Total" });
    expect(dn).toContain("55.0%");

    const sp = renderSparkline([2, 5, 3, 8, 12]);
    expect(sp).toContain("<polyline");
  });

  test("composes multi-panel executive dashboard SVG", () => {
    const p1 = renderBarChart([{ label: "A", value: 10 }, { label: "B", value: 20 }], { width: 400, height: 240 });
    const p2 = renderDonutChart([{ label: "X", value: 60 }, { label: "Y", value: 40 }], { width: 400, height: 240 });
    const dash = composeExecutiveDashboard({
      title: "Morocco RGPH 2024",
      subtitle: "Executive Summary",
      badge: "VERIFIED",
      footer: "HCP 2024",
      kpis: [{ label: "Population", value: "36.8M", delta: "+8.8%", trend: "up" }],
      panels: [
        { x: 36, y: 200, width: 640, height: 340, svg: p1 },
        { x: 700, y: 200, width: 640, height: 340, svg: p2 },
      ],
    });
    expect(dash).toContain("Morocco RGPH 2024");
    expect(dash).toContain("VERIFIED");
    expect(dash).toContain("POPULATION");
    expect(dash).toContain("</svg>");
  });
});
