/**
 * Messy Moroccan address normalization, duplicate clustering, and COD order risk scoring.
 */

export interface AddressRecordInput {
  readonly id: string;
  readonly rawAddress: string;
  readonly phone?: string;
  readonly city?: string;
  readonly postcode?: string;
}

export interface DuplicateCluster {
  readonly canonicalId: string;
  readonly canonicalAddress: string;
  readonly memberIds: readonly string[];
  readonly similarityScore: number;
  readonly matchReason: "phone+address" | "exact_normalized" | "fuzzy_tokens";
}

const ABBREV_MAP: ReadonlyArray<readonly [RegExp, string]> = [
  [/\b(?:bd|blvd|bvd)\.?\b/gi, "boulevard"],
  [/\b(?:av|ave)\.?\b/gi, "avenue"],
  [/\b(?:imm|im|bat|batiment)\.?\b/gi, "immeuble"],
  [/\b(?:appt|apt|app|cha9a|chaka)\.?\b/gi, "appartement"],
  [/\b(?:res|resid|iqama)\.?\b/gi, "residence"],
  [/\b(?:etg|etage)\.?\b/gi, "etage"],
  [/\b(?:q|qt|quart)\.?\b/gi, "quartier"],
  [/\b(?:lot|lotiss|tajzia)\.?\b/gi, "lotissement"],
  [/\b(?:hh)\b/gi, "hay hassani"],
  [/\b(?:casa|dar lbida|casablanka)\b/gi, "casablanca"],
  [/\b(?:rbt)\b/gi, "rabat"],
  [/\b(?:kesh|kech|marrakch|marrakesh)\b/gi, "marrakech"],
  [/\b(?:tng|tanja|tangier)\b/gi, "tanger"],
  [/\b(?:fez|fas)\b/gi, "fes"],
  [/\b(?:m3arif|maarif)\b/gi, "maarif"],
  [/\b(?:md\s*5|mohamed\s*v|mohammed\s*5|mohamed\s*5)\b/gi, "mohammed v"],
  [/\b(?:h2|hassan\s*2)\b/gi, "hassan ii"],
  [/المعاريف/g, "maarif"],
  [/الدار\s*البيضاء/g, "casablanca"],
  [/الرباط/g, "rabat"],
  [/مراكش/g, "marrakech"],
  [/طنجة/g, "tanger"],
  [/فاس/g, "fes"],
  [/أكادير|اكادير/g, "agadir"],
  [/شارع/g, "boulevard"],
  [/زنقة/g, "rue"],
  [/عمارة/g, "immeuble"],
  [/شقة/g, "appartement"],
  [/حي/g, "hay"],
];

export function normalizeAddressCanonical(raw: string): string {
  let s = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  for (const [re, rep] of ABBREV_MAP) {
    s = s.replace(re, ` ${rep} `);
  }
  return s
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenJaccard(a: string, b: string): number {
  const sa = new Set(a.split(" ").filter(Boolean));
  const sb = new Set(b.split(" ").filter(Boolean));
  if (sa.size === 0 || sb.size === 0) return 0;
  let inter = 0;
  for (const t of sa) if (sb.has(t)) inter++;
  return inter / (sa.size + sb.size - inter);
}

/** Cluster duplicate Moroccan addresses across FR/AR/Arabizi spelling variants. */
export function deduplicateAddresses(
  records: readonly AddressRecordInput[],
  threshold = 0.65
): DuplicateCluster[] {
  const normList = records.map((r) => ({
    rec: r,
    norm: normalizeAddressCanonical(`${r.rawAddress} ${r.city ?? ""} ${r.postcode ?? ""}`),
    phone: (r.phone ?? "").replace(/\D/g, "").slice(-9),
  }));

  const visited = new Set<number>();
  const clusters: DuplicateCluster[] = [];

  for (let i = 0; i < normList.length; i++) {
    if (visited.has(i)) continue;
    visited.add(i);
    const seed = normList[i]!;
    const members: string[] = [seed.rec.id];
    let bestSim = 1;
    let reason: DuplicateCluster["matchReason"] = "exact_normalized";

    for (let j = i + 1; j < normList.length; j++) {
      if (visited.has(j)) continue;
      const cand = normList[j]!;
      const sim = seed.norm === cand.norm ? 1 : tokenJaccard(seed.norm, cand.norm);
      const samePhone = seed.phone.length === 9 && seed.phone === cand.phone;
      if (seed.norm === cand.norm) {
        visited.add(j);
        members.push(cand.rec.id);
        reason = "exact_normalized";
      } else if (samePhone && sim >= 0.35) {
        visited.add(j);
        members.push(cand.rec.id);
        bestSim = Math.min(bestSim, Number(sim.toFixed(2)));
        reason = "phone+address";
      } else if (sim >= threshold) {
        visited.add(j);
        members.push(cand.rec.id);
        bestSim = Math.min(bestSim, Number(sim.toFixed(2)));
        reason = "fuzzy_tokens";
      }
    }

    clusters.push({
      canonicalId: seed.rec.id,
      canonicalAddress: seed.norm,
      memberIds: members,
      similarityScore: bestSim,
      matchReason: reason,
    });
  }

  return clusters;
}

export interface CodQueueRiskReport {
  readonly riskScore: number; // 0 (ready) .. 100 (high RTS/cancellation risk)
  readonly riskTier: "low" | "medium" | "high";
  readonly signals: readonly string[];
  readonly recommendedAction: "dispatch" | "call_confirm" | "hold_verify" | "cancel_review";
}

/** Score a Moroccan COD order message for delivery / RTS / ambiguity risk before dispatch. */
export function scoreCodOrderMessage(text: string): CodQueueRiskReport {
  const s = text.toLowerCase();
  let score = 15;
  const signals: string[] = [];

  if (/\b(annul|mabghitch|la\s*bghitch|cancel|rja3|blach|nsit|ma\s*bghit)\b/.test(s) || /(إلغاء|ملغي|مابغيتش|بلاش)/.test(text)) {
    score += 55;
    signals.push("cancellation_keyword");
  }
  if (/\b(khaser|mkhsour|harss|arnaque|nasb|fake|scam|complaint|chika)\b/.test(s) || /(خاسر|نصب|شكاية|مغشوش)/.test(text)) {
    score += 35;
    signals.push("dispute_or_complaint_signal");
  }
  if (!/(?:\+212|0)[567]\d{8}/.test(text.replace(/[\s.-]/g, ""))) {
    score += 25;
    signals.push("missing_valid_ma_phone");
  }
  if (!/\b(casa|casablanca|rabat|marrakech|kesh|fes|meknes|tanger|tetouan|agadir|oujda|nador|safi|kenitra|eljadida|jadida|settat|laayoune|dakhla|guelmim|errachidia|ouarzazate|beni\s*mellal)\b/i.test(s) &&
      !/(الدار\s*البيضاء|الرباط|مراكش|فاس|مكناس|طنجة|تطوان|أكادير|اكادير|وجدة|الناظور|آسفي|القنيطرة|الجديدة|العيون|الداخلة)/.test(text)) {
    score += 18;
    signals.push("missing_city");
  }
  if (/\b(ghir|maybe|nchouf|chof|b3d|later|nsowalk|momkin|safi\s*mn\s*b3d)\b/.test(s)) {
    score += 15;
    signals.push("hesitation_language");
  }
  if (/\b(konfirmi|confirm|ok|wakha|safi\s*sift|akid)\b/.test(s) || /(واخا|مأكد|أكد|صيفط)/.test(text)) {
    score -= 15;
    signals.push("explicit_confirmation");
  }
  if (/\b(imm|immeuble|cha9a|apt|appt|etage|hay|bd|rue)\b/.test(s) || /(عمارة|شقة|طابق|حي|شارع|زنقة)/.test(text)) {
    score -= 8;
    signals.push("detailed_street_address");
  }

  const bounded = Math.max(0, Math.min(100, score));
  const riskTier: CodQueueRiskReport["riskTier"] = bounded >= 60 ? "high" : bounded >= 30 ? "medium" : "low";
  const recommendedAction: CodQueueRiskReport["recommendedAction"] =
    bounded >= 70 ? "cancel_review" : bounded >= 45 ? "hold_verify" : bounded >= 25 ? "call_confirm" : "dispatch";

  return { riskScore: bounded, riskTier, signals, recommendedAction };
}
