import { describe, expect, test } from "bun:test";
import {
  buildHeatmapLut,
  Camera2D,
  computeHexbins,
  computeScaleBar,
  measureRulerMetrics,
  placeLabelsWithoutOverlap,
  rasterizeKdeGrid,
} from "../packages/engine-2d/src/index.js";

describe("@kharta/engine-2d (headless core math)", () => {
  test("Camera2D projects and round-trips Moroccan coordinates across projections", () => {
    for (const proj of ["mercator", "albers-morocco", "equirectangular", "epsg:26191"] as const) {
      const cam = new Camera2D(proj, 1024, 768, 2);
      cam.fitBounds([-17.1, 20.8, -1.0, 35.9], 40);
      const casa: [number, number] = [-7.5898, 33.5731];
      const [sx, sy] = cam.lngLatToScreen(casa);
      const rt = cam.screenToLngLat(sx, sy);
      expect(Math.abs(rt[0] - casa[0])).toBeLessThan(0.01);
      expect(Math.abs(rt[1] - casa[1])).toBeLessThan(0.01);
    }
  });

  test("Camera2D zoomAtScreen preserves anchor coordinate & flyTo/inertia tick to rest", () => {
    const cam = new Camera2D("mercator", 800, 600, 1);
    cam.fitBounds([-17.1, 20.8, -1.0, 35.9], 30);
    const before = cam.screenToLngLat(400, 300);
    cam.zoomAtScreen(400, 300, 2);
    const after = cam.screenToLngLat(400, 300);
    expect(Math.abs(before[0] - after[0])).toBeLessThan(1e-4);
    expect(Math.abs(before[1] - after[1])).toBeLessThan(1e-4);

    cam.flyTo([-15.9399, 23.7152], 1.5, 500, 0);
    expect(cam.tick(250)).toBe(true);
    expect(cam.tick(600)).toBe(true);
    expect(cam.tick(650)).toBe(false);
    expect(cam.zoom).toBeCloseTo(1.5, 5);
  });

  test("collision-culls overlapping labels respecting priority", () => {
    const cam = new Camera2D("mercator", 800, 600, 1);
    cam.fitBounds([-12, 28, -4, 36], 20);
    const placed = placeLabelsWithoutOverlap(
      [
        { id: "hi", text: "Casablanca", subtext: "الدار البيضاء", coord: [-7.5898, 33.5731], priority: 100 },
        { id: "lo", text: "OverlapTown", coord: [-7.59, 33.57], priority: 1 },
        { id: "far", text: "Agadir", coord: [-9.5981, 30.4278], priority: 50 },
      ],
      cam
    );
    const ids = placed.map((p) => p.id);
    expect(ids).toContain("hi");
    expect(ids).toContain("far");
    expect(ids).not.toContain("lo");
  });

  test("computes scale bar and ruler distance/area metrics", () => {
    const cam = new Camera2D("mercator", 960, 640, 1);
    cam.fitBounds([-17.1, 20.8, -1.0, 35.9], 40);
    const sb = computeScaleBar(cam);
    expect(sb.km).toBeGreaterThan(0);
    expect(sb.widthPx).toBeGreaterThanOrEqual(24);

    const ruler = measureRulerMetrics([
      [-7.5898, 33.5731], // Casablanca
      [-6.8498, 34.0209], // Rabat
      [-7.9811, 31.6295], // Marrakech
    ]);
    expect(ruler.segmentsKm[0]!).toBeGreaterThan(75);
    expect(ruler.segmentsKm[0]!).toBeLessThan(100);
    expect(ruler.areaKm2).toBeGreaterThan(5000);
  });

  test("computes axial hexbins, heatmap LUTs, and CPU Gaussian KDE raster", () => {
    const lut = buildHeatmapLut("zellige");
    expect(lut.length).toBe(256 * 4);
    expect(lut[3]).toBe(0);
    expect(lut[255 * 4 + 3]!).toBeGreaterThan(200);

    const bins = computeHexbins([
      [-7.58, 33.57],
      [-7.59, 33.58],
      [-15.94, 23.71],
    ]);
    expect(bins.length).toBe(2);
    expect(bins.reduce((s, b) => s + b.count, 0)).toBe(3);

    const cam = new Camera2D("mercator", 640, 480, 1);
    cam.fitBounds([-17.1, 20.8, -1.0, 35.9], 20);
    const rgba = rasterizeKdeGrid(
      [{ coord: [-7.5898, 33.5731], weight: 5 }, { coord: [-6.8498, 34.0209], weight: 2 }],
      cam,
      64,
      48,
      24,
      "emerald"
    );
    expect(rgba.length).toBe(64 * 48 * 4);
    const nonZeroAlpha = Array.from(rgba).filter((_, i) => i % 4 === 3 && rgba[i]! > 0).length;
    expect(nonZeroAlpha).toBeGreaterThan(10);
  });
});
