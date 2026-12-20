/**
 * SARIF 2.1.0 & Terminal Table Formatters for Morocco GeoJSON Diff Results.
 */
import type { GeoJsonDiffReport } from "./index.js";

export interface SarifLog {
  readonly $schema: string;
  readonly version: "2.1.0";
  readonly runs: readonly {
    readonly tool: { readonly driver: { readonly name: string; readonly version: string } };
    readonly results: readonly {
      readonly ruleId: string;
      readonly level: "error" | "warning" | "note";
      readonly message: { readonly text: string };
    }[];
  }[];
}

export function diffReportToSarif(report: GeoJsonDiffReport, version = "0.8.0"): SarifLog {
  const results: {
    readonly ruleId: string;
    readonly level: "error" | "warning" | "note";
    readonly message: { readonly text: string };
  }[] = [];

  if (report.southernCoverageLost) {
    results.push({
      ruleId: "kharta/southern-border-integrity",
      level: "error",
      message: { text: "Southern regions or latitude coverage regressed compared to baseline (>1° loss)." },
    });
  }
  for (const id of report.removedIds) {
    results.push({
      ruleId: "kharta/feature-removed",
      level: "error",
      message: { text: `Feature removed from GeoJSON layer: ${id}` },
    });
  }
  for (const id of report.modifiedIds) {
    results.push({
      ruleId: "kharta/geometry-mutated",
      level: "warning",
      message: { text: `Vertex count or bounding box shifted for feature: ${id}` },
    });
  }
  for (const id of report.addedIds) {
    results.push({
      ruleId: "kharta/feature-added",
      level: "note",
      message: { text: `New feature added: ${id}` },
    });
  }

  return {
    $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    version: "2.1.0",
    runs: [
      {
        tool: { driver: { name: "kharta-diff", version } },
        results,
      },
    ],
  };
}

export function formatDiffSummaryTable(report: GeoJsonDiffReport): string {
  const passed = !report.southernCoverageLost && report.removedIds.length === 0;
  const lines = [
    "Kharta GeoJSON Diff Summary",
    "───────────────────────────",
    `Baseline features : ${report.baselineCount}`,
    `Candidate features: ${report.candidateCount}`,
    `Added             : ${report.addedIds.length}`,
    `Removed           : ${report.removedIds.length}`,
    `Modified geometry : ${report.modifiedIds.length}`,
    `Southern integrity: ${report.southernCoverageLost ? "REGRESSION DETECTED" : "OK"}`,
    `Overall status    : ${passed ? "PASS" : "FAIL"}`,
  ];
  if (report.removedIds.length > 0) lines.push(`Removed IDs       : ${report.removedIds.join(", ")}`);
  if (report.modifiedIds.length > 0) lines.push(`Modified IDs      : ${report.modifiedIds.slice(0, 12).join(", ")}`);
  return lines.join("\n");
}
