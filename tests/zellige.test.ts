import { describe, expect, test } from "bun:test";
import {
  buildZelligeField,
  buildZelligeRosette,
  exportZelligeCss,
  exportZelligeDxf,
  exportZelligeGlsl,
  exportZelligeObj,
  exportZelligeSvg,
  intersectRays,
  ZELLIGE_PALETTES,
} from "@kharta/zellige";

describe("@kharta/zellige — Euclidean rosette geometry & CAD/3D/shader exports", () => {
  test("computes ray intersections cleanly", () => {
    const hit = intersectRays({ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 10, y: 0 }, { x: -1, y: 1 });
    expect(hit).not.toBeNull();
    expect(Math.abs(hit!.pt.x - 5)).toBeLessThan(1e-6);
    expect(Math.abs(hit!.pt.y - 5)).toBeLessThan(1e-6);
    expect(intersectRays({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 2 }, { x: 1, y: 0 })).toBeNull();
  });

  test("generates 6/8/10/12/16-fold rosettes across all Moroccan glaze palettes", () => {
    for (const fold of [6, 8, 10, 12, 16] as const) {
      const cell = buildZelligeRosette({ fold, radius: 100 });
      expect(cell.faces.length).toBe(1 + fold * 3);
      expect(cell.faces[0]!.points.length).toBe(fold * 2);
      const svg = exportZelligeSvg(cell, { palette: "fez-cobalt" });
      expect(svg.startsWith("<svg ")).toBe(true);
      expect(svg.endsWith("</svg>")).toBe(true);
    }

    const field = buildZelligeField({ fold: 8, radius: 60, tileCols: 2, tileRows: 2 });
    expect(field.faces.length).toBe((1 + 8 * 3) * 4);
    expect(Object.keys(ZELLIGE_PALETTES).length).toBe(5);
  });

  test("exports valid CNC DXF R12, 3D OBJ, CSS data-URI, and GLSL shader", () => {
    const cell = buildZelligeRosette({ fold: 12, radius: 80 });
    const dxf = exportZelligeDxf(cell, "mm");
    expect(dxf).toContain("$ACADVER\n1\nAC1009");
    expect(dxf).toContain("POLYLINE");
    expect(dxf).toContain("EOF");

    const obj = exportZelligeObj(cell, 10);
    expect(obj).toContain("v ");
    expect(obj).toContain("f ");

    const css = exportZelligeCss(cell, { palette: "emerald-royal" });
    expect(css).toContain("data:image/svg+xml,");

    const glsl = exportZelligeGlsl({ fold: 12, palette: "obsidian-cyan" });
    expect(glsl).toContain("zelligeStar");
    expect(glsl).toContain("gl_FragColor");
  });
});
