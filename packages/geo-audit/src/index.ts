import { ringSignedArea, type LngLat } from "@kharta/core";

export type AuditSeverity = "error" | "warning" | "note";

export interface AuditFinding {
  ruleId: "MA001" | "MA002" | "MA003" | "MA004" | "MA005" | "MA006";
  severity: AuditSeverity;
  message: string;
  file?: string;
  featureId?: string;
  remediation: string;
}

export interface AuditReport {
  file?: string;
  passed: boolean;
  featureCount: number;
  bbox: [number, number, number, number] | null;
  findings: AuditFinding[];
  summary: {
    errors: number;
    warnings: number;
    notes: number;
  };
}

interface RawFeature {
  id?: string | number;
  properties?: Record<string, unknown> | null;
  geometry?: {
    type?: string;
    coordinates?: unknown;
  } | null;
}

function walkRings(geom: RawFeature["geometry"]): Array<{ ring: LngLat[]; isOuter: boolean }> {
  if (!geom || !geom.coordinates) return [];
  const out: Array<{ ring: LngLat[]; isOuter: boolean }> = [];
  if (geom.type === "Polygon" && Array.isArray(geom.coordinates)) {
    (geom.coordinates as LngLat[][]).forEach((ring, i) => {
      if (Array.isArray(ring)) out.push({ ring, isOuter: i === 0 });
    });
  } else if (geom.type === "MultiPolygon" && Array.isArray(geom.coordinates)) {
    for (const poly of geom.coordinates as LngLat[][][]) {
      if (!Array.isArray(poly)) continue;
      poly.forEach((ring, i) => {
        if (Array.isArray(ring)) out.push({ ring, isOuter: i === 0 });
      });
    }
  }
  return out;
}

/**
 * Audit a GeoJSON FeatureCollection representing Morocco for completeness,
 * topology correctness, winding order, and WGS84 coordinate validity.
 */
export function auditMoroccoGeoJson(
  raw: unknown,
  options: { file?: string; expectRegions?: boolean } = {}
): AuditReport {
  const findings: AuditFinding[] = [];
  const add = (f: AuditFinding) =>
    findings.push(options.file ? { ...f, file: options.file } : f);

  const obj = raw as { type?: string; features?: RawFeature[] } | null;
  if (!obj || obj.type !== "FeatureCollection" || !Array.isArray(obj.features)) {
    add({
      ruleId: "MA006",
      severity: "error",
      message: "Input is not a valid GeoJSON FeatureCollection.",
      remediation: "Provide a GeoJSON FeatureCollection with a `features` array.",
    });
    return finalize(options.file, 0, null, findings);
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let nonWgs84Flagged = false;
  let unclosedCount = 0;
  let windingCount = 0;

  const features = obj.features;
  const haystacks: string[] = [];

  for (let i = 0; i < features.length; i++) {
    const feat = features[i]!;
    const fid = String(feat.id ?? feat.properties?.code ?? i);
    const propStr = JSON.stringify(feat.properties ?? {}).toLowerCase();
    haystacks.push(propStr);

    const rings = walkRings(feat.geometry);
    for (const { ring, isOuter } of rings) {
      if (ring.length < 4) {
        unclosedCount++;
        if (unclosedCount <= 5) {
          add({
            ruleId: "MA004",
            severity: "error",
            featureId: fid,
            message: `Ring in feature "${fid}" has fewer than 4 vertices (${ring.length}).`,
            remediation: "Close every linear ring with at least 4 coordinates (first === last).",
          });
        }
        continue;
      }

      const first = ring[0]!;
      const last = ring[ring.length - 1]!;
      if (
        Math.abs(first[0] - last[0]) > 1e-6 ||
        Math.abs(first[1] - last[1]) > 1e-6
      ) {
        unclosedCount++;
        if (unclosedCount <= 5) {
          add({
            ruleId: "MA004",
            severity: "error",
            featureId: fid,
            message: `Ring in feature "${fid}" is not closed.`,
            remediation: "Repeat the first coordinate as the final vertex.",
          });
        }
      }

      for (const pt of ring) {
        const x = pt[0];
        const y = pt[1];
        if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 180 || Math.abs(y) > 90) {
          if (!nonWgs84Flagged) {
            nonWgs84Flagged = true;
            add({
              ruleId: "MA006",
              severity: "error",
              featureId: fid,
              message: `Non-WGS84 or invalid coordinate detected ([${x}, ${y}]).`,
              remediation: "Reproject coordinates (e.g. Merchich EPSG:26191-26195) back to WGS84 lon/lat degrees.",
            });
          }
          continue;
        }
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }

      const sa = ringSignedArea(ring);
      if ((isOuter && sa < -1e-10) || (!isOuter && sa > 1e-10)) {
        windingCount++;
        if (windingCount <= 5) {
          add({
            ruleId: "MA005",
            severity: "warning",
            featureId: fid,
            message: `Ring winding violates RFC 7946 in feature "${fid}" (${isOuter ? "outer ring is CW" : "hole ring is CCW"}).`,
            remediation: "Normalize outer rings CCW and holes CW via @kharta/core normalizeMultiPolygonWinding().",
          });
        }
      }
    }
  }

  const bbox: [number, number, number, number] | null =
    Number.isFinite(minX) ? [minX, minY, maxX, maxY] : null;

  // Rule MA001: Full national lat/lon extent check
  if (bbox && !nonWgs84Flagged) {
    if (bbox[1] > 22.5) {
      add({
        ruleId: "MA001",
        severity: "error",
        message: `Southern extent truncated at ${bbox[1].toFixed(3)}°N (expected <= 22.5°N covering southern provinces down to ~20.77°N).`,
        remediation: "Use @kharta/data verified full-territory boundaries.",
      });
    }
    if (bbox[0] > -16.5) {
      add({
        ruleId: "MA001",
        severity: "warning",
        message: `Western extent stops at ${bbox[0].toFixed(3)}°W (expected <= -16.5°W).`,
        remediation: "Verify southern Atlantic coastline inclusion (Dakhla-Oued Ed-Dahab).",
      });
    }
    if (bbox[3] < 35.6) {
      add({
        ruleId: "MA001",
        severity: "warning",
        message: `Northern extent stops at ${bbox[3].toFixed(3)}°N (expected >= 35.6°N).`,
        remediation: "Verify Tanger-Tétouan-Al Hoceima coastline inclusion.",
      });
    }
  }

  // Rule MA002: 12 official regions check (since Decree 2-15-40)
  const looksRegional = options.expectRegions || (features.length >= 10 && features.length <= 18);
  if (looksRegional && features.length !== 12) {
    add({
      ruleId: "MA002",
      severity: "error",
      message: `Expected 12 official Moroccan regions (2015 division), found ${features.length}.`,
      remediation:
        features.length === 16
          ? "Dataset appears to use the deprecated pre-2015 16-region division. Upgrade to @kharta/data."
          : "Verify dataset matches HCP RGPH 2024 12-region structure.",
    });
  }

  // Rule MA003: Southern region presence check when regional dataset
  if (looksRegional) {
    const joined = haystacks.join(" ");
    const required = [
      { key: "guelmim", label: "Guelmim-Oued Noun (10)" },
      { key: "laayoune|laâyoune|العيون", label: "Laâyoune-Sakia El Hamra (11)" },
      { key: "dakhla|الداخلة", label: "Dakhla-Oued Ed-Dahab (12)" },
    ];
    for (const req of required) {
      if (!new RegExp(req.key, "i").test(joined)) {
        add({
          ruleId: "MA003",
          severity: "warning",
          message: `Region "${req.label}" name not detected in feature properties.`,
          remediation: "Ensure all 12 official regions carry Arabic/French names and HCP codes.",
        });
      }
    }
  }

  return finalize(options.file, features.length, bbox, findings);
}

function finalize(
  file: string | undefined,
  featureCount: number,
  bbox: [number, number, number, number] | null,
  findings: AuditFinding[]
): AuditReport {
  const errors = findings.filter((f) => f.severity === "error").length;
  const warnings = findings.filter((f) => f.severity === "warning").length;
  const notes = findings.filter((f) => f.severity === "note").length;
  return {
    ...(file ? { file } : {}),
    passed: errors === 0,
    featureCount,
    bbox,
    findings,
    summary: { errors, warnings, notes },
  };
}

/** Convert an AuditReport into SARIF v2.1.0 JSON for GitHub Code Scanning. */
export function toSarif(reports: readonly AuditReport[]) {
  const ruleDefs = [
    { id: "MA001", shortDescription: { text: "Incomplete Morocco national bounding extent" } },
    { id: "MA002", shortDescription: { text: "Region count does not match official 12-region division" } },
    { id: "MA003", shortDescription: { text: "Missing southern region identifier in properties" } },
    { id: "MA004", shortDescription: { text: "Unclosed or degenerate GeoJSON linear ring" } },
    { id: "MA005", shortDescription: { text: "RFC 7946 ring winding violation" } },
    { id: "MA006", shortDescription: { text: "Invalid GeoJSON structure or non-WGS84 coordinates" } },
  ];

  const results = reports.flatMap((rep) =>
    rep.findings.map((f) => ({
      ruleId: f.ruleId,
      level: f.severity === "error" ? "error" : f.severity === "warning" ? "warning" : "note",
      message: { text: `${f.message} Remediation: ${f.remediation}` },
      locations: [
        {
          physicalLocation: {
            artifactLocation: { uri: f.file ?? rep.file ?? "input.geojson" },
          },
        },
      ],
    }))
  );

  return {
    version: "2.1.0",
    $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    runs: [
      {
        tool: {
          driver: {
            name: "kharta-geo-audit",
            version: "0.1.0",
            informationUri: "https://github.com/swift0xdev/kharta",
            rules: ruleDefs,
          },
        },
        results,
      },
    ],
  };
}
