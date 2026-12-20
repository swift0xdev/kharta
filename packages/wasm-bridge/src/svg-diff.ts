/**
 * Visual Side-by-Side SVG Renderer for Morocco GeoJSON Diff Reports.
 * Highlights removed features in crimson, modified geometries in amber, and intact regions in emerald.
 */
import type { GeoJsonDiffReport } from "./index.js";

interface DrawFeature {
  readonly properties?: Record<string, unknown>;
  readonly geometry?: { readonly type?: string; readonly coordinates?: unknown };
}

function getPolygons(geom?: DrawFeature["geometry"]): readonly (readonly (readonly [number, number][])[])[] {
  if (!geom || !geom.coordinates) return [];
  if (geom.type === "Polygon") return [geom.coordinates as readonly (readonly [number, number][])[]];
  if (geom.type === "MultiPolygon") return geom.coordinates as readonly (readonly (readonly [number, number][])[])[];
  return [];
}

function escXml(s: string): string {
  return s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

/**
 * Render an offline visual SVG comparison of baseline vs candidate Morocco GeoJSON layers.
 */
export function renderGeoJsonDiffSvg(
  baseline: { readonly features?: readonly DrawFeature[] },
  candidate: { readonly features?: readonly DrawFeature[] },
  report: GeoJsonDiffReport,
  options: { readonly width?: number; readonly height?: number } = {}
): string {
  const w = options.width ?? 960;
  const h = options.height ?? 480;
  const removed = new Set(report.removedIds);
  const modified = new Set(report.modifiedIds);
  const added = new Set(report.addedIds);

  const lonMin = -17.3, lonMax = -0.8, latMin = 20.5, latMax = 36.2;
  const pad = 26;
  const panelW = (w - pad * 3) / 2;
  const panelH = h - 76;

  const project = (lon: number, lat: number, xOffset: number): string => {
    const x = xOffset + ((lon - lonMin) / (lonMax - lonMin)) * panelW;
    const y = 52 + ((latMax - lat) / (latMax - latMin)) * panelH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };

  const renderLayer = (feats: readonly DrawFeature[], xOffset: number, side: "base" | "cand"): string => {
    const paths: string[] = [];
    feats.forEach((f, idx) => {
      const code = String(f.properties?.code ?? idx);
      let fill = "#0f766e";
      let stroke = "#d4af37";
      if (side === "base" && removed.has(code)) {
        fill = "#b91c1c";
        stroke = "#fca5a5";
      } else if (modified.has(code)) {
        fill = "#b45309";
        stroke = "#fde68a";
      } else if (side === "cand" && added.has(code)) {
        fill = "#0284c7";
        stroke = "#bae6fd";
      }
      for (const poly of getPolygons(f.geometry)) {
        const d = poly
          .map((ring) => ring.map(([lon, lat], i) => `${i === 0 ? "M" : "L"}${project(lon, lat, xOffset)}`).join(" ") + " Z")
          .join(" ");
        if (d.trim()) {
          paths.push(`<path d="${d}" fill="${fill}" fill-opacity="0.88" stroke="${stroke}" stroke-width="0.9" />`);
        }
      }
    });
    return paths.join("\n");
  };

  const statusText = report.southernCoverageLost
    ? "FAIL — SOUTHERN BORDER REGRESSION"
    : report.removedIds.length > 0
      ? `FAIL — ${report.removedIds.length} FEATURE(S) REMOVED`
      : "PASS — TERRITORY INTACT";
  const statusColor = report.southernCoverageLost || report.removedIds.length > 0 ? "#ef4444" : "#10b981";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="#070e18" rx="12" />
  <text x="${pad}" y="30" fill="#f8fafc" font-family="Inter,Segoe UI,sans-serif" font-size="16" font-weight="700">Kharta GeoJSON Diff</text>
  <text x="${w - pad}" y="30" fill="${statusColor}" text-anchor="end" font-family="ui-monospace,monospace" font-size="12" font-weight="700">${escXml(statusText)}</text>
  <text x="${pad}" y="48" fill="#94a3b8" font-family="ui-monospace,monospace" font-size="11">Baseline (${report.baselineCount})</text>
  <text x="${pad * 2 + panelW}" y="48" fill="#94a3b8" font-family="ui-monospace,monospace" font-size="11">Candidate (${report.candidateCount})</text>
  <rect x="${pad}" y="52" width="${panelW}" height="${panelH}" fill="#0c1727" rx="8" stroke="rgba(212,175,55,0.22)" />
  <rect x="${pad * 2 + panelW}" y="52" width="${panelW}" height="${panelH}" fill="#0c1727" rx="8" stroke="rgba(212,175,55,0.22)" />
  ${renderLayer(baseline.features ?? [], pad, "base")}
  ${renderLayer(candidate.features ?? [], pad * 2 + panelW, "cand")}
</svg>`;
}
