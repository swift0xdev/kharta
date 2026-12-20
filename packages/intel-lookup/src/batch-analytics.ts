/**
 * Batch intelligence analytics for Moroccan CRM, e-commerce COD lead lists,
 * vehicle fleets, and compliance audits (100% local, zero data exfiltration).
 */

import { lookupPlatePrefecture, resolvePhoneDetailed } from "@kharta/ma-directory";
import { omniLookup } from "./omni.js";
import type { OmniLookupResult } from "./types.js";

export interface BatchAnalyticsSummary {
  readonly totalRows: number;
  readonly uniqueRows: number;
  readonly duplicateCount: number;
  readonly byKind: Readonly<Record<string, number>>;
  readonly operatorBreakdown: {
    readonly iam: number;
    readonly orange: number;
    readonly inwi: number;
    readonly otherMobile: number;
    readonly landline: number;
    readonly tollFreeOrSpecial: number;
    readonly invalidPhones: number;
  };
  readonly operatorSharePct: {
    readonly iam: number;
    readonly orange: number;
    readonly inwi: number;
  };
  readonly regionCounts: Readonly<Record<string, number>>;
  readonly plateCityCounts: Readonly<Record<string, number>>;
  readonly piiRisk: {
    readonly cinCount: number;
    readonly ribOrIbanCount: number;
    readonly iceCount: number;
    readonly phoneCount: number;
    readonly emailCount: number;
    readonly riskLevel: "low" | "medium" | "high";
  };
  readonly invalidQueries: readonly string[];
  readonly results: readonly OmniLookupResult[];
}

function pct(part: number, total: number): number {
  return total > 0 ? Number(((part / total) * 100).toFixed(1)) : 0;
}

/**
 * Analyze a list of raw Moroccan identifiers (phones, plates, RIB/IBAN, ICE, CNIE, postcodes, emails)
 * and return operator share, regional spread, duplicate count, and CNDP sensitivity rating.
 */
export function analyzeBatchIntelligence(items: readonly string[]): BatchAnalyticsSummary {
  const cleaned = items.map((s) => s.trim()).filter(Boolean);
  const uniqueSet = new Set(cleaned.map((s) => s.toLowerCase()));
  const byKind: Record<string, number> = {};
  const regionCounts: Record<string, number> = {};
  const plateCityCounts: Record<string, number> = {};
  const invalidQueries: string[] = [];

  let iam = 0;
  let orange = 0;
  let inwi = 0;
  let otherMobile = 0;
  let landline = 0;
  let tollFreeOrSpecial = 0;
  let invalidPhones = 0;

  let cinCount = 0;
  let ribOrIbanCount = 0;
  let iceCount = 0;
  let phoneCount = 0;
  let emailCount = 0;

  const results: OmniLookupResult[] = [];

  for (const raw of cleaned) {
    const res = omniLookup(raw);
    results.push(res);
    byKind[res.detectedKind] = (byKind[res.detectedKind] ?? 0) + 1;

    const first = res.cards[0];
    if (first?.status === "bad" || res.detectedKind === "unknown") {
      invalidQueries.push(raw);
    }

    if (res.detectedKind === "phone") {
      phoneCount++;
      const ph = resolvePhoneDetailed(raw);
      if (!ph.valid) {
        invalidPhones++;
      } else if (ph.kind === "mobile") {
        if (ph.operator?.id === "iam") iam++;
        else if (ph.operator?.id === "orange") orange++;
        else if (ph.operator?.id === "inwi") inwi++;
        else otherMobile++;
      } else if (ph.kind === "landline") {
        landline++;
        if (ph.regionCode) regionCounts[ph.regionCode] = (regionCounts[ph.regionCode] ?? 0) + 1;
      } else if (ph.kind === "toll_free" || ph.kind === "special_rate") {
        tollFreeOrSpecial++;
      }
    } else if (res.detectedKind === "plate") {
      const codeField = first?.fields.find((f) => f.label === "Prefecture Code")?.value;
      const code = codeField ? Number(codeField) : NaN;
      if (Number.isFinite(code)) {
        const pref = lookupPlatePrefecture(code);
        if (pref) {
          plateCityCounts[pref.cityFr] = (plateCityCounts[pref.cityFr] ?? 0) + 1;
          regionCounts[pref.regionCode] = (regionCounts[pref.regionCode] ?? 0) + 1;
        }
      }
    } else if (res.detectedKind === "cin") {
      cinCount++;
    } else if (res.detectedKind === "rib" || res.detectedKind === "iban") {
      ribOrIbanCount++;
    } else if (res.detectedKind === "ice") {
      iceCount++;
    } else if (res.detectedKind === "email") {
      emailCount++;
    }

    // Also pull region code from generic `Region` field like `Casablanca-Settat (06)`
    if (res.detectedKind !== "phone" && res.detectedKind !== "plate") {
      const regVal = first?.fields.find((f) => f.label === "Region")?.value;
      const rm = regVal ? /\((\d{2})\)/.exec(regVal) : null;
      if (rm?.[1]) {
        regionCounts[rm[1]] = (regionCounts[rm[1]] ?? 0) + 1;
      }
    }
  }

  const mobileAttributed = iam + orange + inwi;
  const sensitiveTotal = cinCount * 3 + ribOrIbanCount * 3 + phoneCount + emailCount;
  const riskLevel: BatchAnalyticsSummary["piiRisk"]["riskLevel"] =
    cinCount > 0 || ribOrIbanCount > 0 || sensitiveTotal >= 15
      ? "high"
      : sensitiveTotal >= 3
        ? "medium"
        : "low";

  return {
    totalRows: cleaned.length,
    uniqueRows: uniqueSet.size,
    duplicateCount: cleaned.length - uniqueSet.size,
    byKind,
    operatorBreakdown: { iam, orange, inwi, otherMobile, landline, tollFreeOrSpecial, invalidPhones },
    operatorSharePct: {
      iam: pct(iam, mobileAttributed),
      orange: pct(orange, mobileAttributed),
      inwi: pct(inwi, mobileAttributed),
    },
    regionCounts,
    plateCityCounts,
    piiRisk: { cinCount, ribOrIbanCount, iceCount, phoneCount, emailCount, riskLevel },
    invalidQueries,
    results,
  };
}

/** Format a compact CLI/Markdown summary of batch operator & regional analytics. */
export function formatBatchAnalyticsMarkdown(summary: BatchAnalyticsSummary): string {
  const lines = [
    `### Kharta Batch Intelligence Summary`,
    ``,
    `- **Total rows:** ${summary.totalRows} (${summary.uniqueRows} unique, ${summary.duplicateCount} duplicates)`,
    `- **Mobile Operator Share (ANRT original prefix):** IAM ${summary.operatorSharePct.iam}% (${summary.operatorBreakdown.iam}) · Orange ${summary.operatorSharePct.orange}% (${summary.operatorBreakdown.orange}) · Inwi ${summary.operatorSharePct.inwi}% (${summary.operatorBreakdown.inwi})`,
    `- **CNDP Loi 09-08 Sensitivity:** \`${summary.piiRisk.riskLevel.toUpperCase()}\` (CNIE: ${summary.piiRisk.cinCount}, RIB/IBAN: ${summary.piiRisk.ribOrIbanCount}, Phones: ${summary.piiRisk.phoneCount}, Emails: ${summary.piiRisk.emailCount})`,
    `- **Invalid / Unrecognized rows:** ${summary.invalidQueries.length}`,
  ];
  const topRegions = Object.entries(summary.regionCounts).sort((a, b) => b[1] - a[1]);
  if (topRegions.length > 0) {
    lines.push(`- **Regions:** ${topRegions.map(([r, c]) => `${r}: ${c}`).join(" · ")}`);
  }
  return lines.join("\n");
}
