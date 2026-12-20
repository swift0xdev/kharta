import type { AdminLevel } from "@kharta/core";
import type { GazetteerEntry } from "@kharta/data";
import {
  charTrigrams,
  damerauLevenshtein,
  isArabic,
  isTifinagh,
  latinPhoneticSkeleton,
  normalizeAny,
  normalizeArabic,
  normalizeDigits,
  normalizeLatin,
  normalizeTifinagh,
  stripArabicArticle,
  stripDarijaPrefix,
} from "./normalize.js";

export type MatchKind =
  | "code"
  | "postcode"
  | "exact"
  | "alias"
  | "phonetic"
  | "prefix"
  | "fuzzy";

export interface SearchResult {
  entry: GazetteerEntry;
  score: number;
  matchKind: MatchKind;
  matchedTerm: string;
}

export interface SearchOptions {
  limit?: number;
  levels?: readonly Exclude<AdminLevel, "national">[];
  regionCode?: string;
  provinceCode?: string;
  minScore?: number;
}

export interface BatchMatchRow {
  input: string;
  match: SearchResult | null;
}

export interface BatchNormalizeReport {
  total: number;
  matched: number;
  unmatched: number;
  matchRate: number;
  rows: BatchMatchRow[];
}

interface IndexedEntry {
  idx: number;
  entry: GazetteerEntry;
  frNorm: string;
  arNorm: string;
  arStripped: string;
  zghNorm: string;
  skeletons: string[];
  aliasesNorm: string[];
  popBoost: number;
  levelBoost: number;
}

const LEVEL_BOOST: Record<Exclude<AdminLevel, "national">, number> = {
  commune: 1.0,
  province: 0.9,
  region: 0.88,
  arrondissement: 0.82,
};

function addPosting(map: Map<string, number[]>, key: string, idx: number): void {
  if (!key) return;
  let list = map.get(key);
  if (!list) {
    list = [idx];
    map.set(key, list);
  } else if (list[list.length - 1] !== idx) {
    list.push(idx);
  }
}

/**
 * Zero-dependency offline Moroccan geocoder with sub-millisecond multi-script search.
 */
export class KhartaSearchIndex {
  private readonly items: IndexedEntry[];
  private readonly byCode = new Map<string, number>();
  private readonly byPostcode = new Map<string, number[]>();
  private readonly byExact = new Map<string, number[]>();
  private readonly byAlias = new Map<string, number[]>();
  private readonly bySkeleton = new Map<string, number[]>();
  private readonly byTrigram = new Map<string, number[]>();

  constructor(entries: readonly GazetteerEntry[]) {
    this.items = new Array(entries.length);

    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i]!;
      const frNorm = normalizeLatin(entry.fr);
      const arNorm = normalizeArabic(entry.ar);
      const arStripped = stripArabicArticle(entry.ar);
      const zghNorm = entry.zgh ? normalizeTifinagh(entry.zgh) : "";
      const aliasesNorm: string[] = [];
      const skeletonSet = new Set<string>();

      const addSkel = (raw: string) => {
        const s = latinPhoneticSkeleton(raw);
        if (s.length >= 2) {
          skeletonSet.add(s);
          addPosting(this.bySkeleton, s, i);
        }
        const stripped = stripDarijaPrefix(raw);
        if (stripped !== normalizeLatin(raw)) {
          const s2 = latinPhoneticSkeleton(stripped);
          if (s2.length >= 2) {
            skeletonSet.add(s2);
            addPosting(this.bySkeleton, s2, i);
          }
        }
      };

      const addTrigrams = (txt: string) => {
        for (const tg of charTrigrams(txt)) {
          addPosting(this.byTrigram, tg, i);
        }
      };

      this.byCode.set(entry.code.toLowerCase(), i);

      addPosting(this.byExact, frNorm, i);
      addPosting(this.byExact, arNorm, i);
      addPosting(this.byExact, arStripped, i);
      if (zghNorm) addPosting(this.byExact, zghNorm, i);

      addSkel(entry.fr);
      addTrigrams(frNorm);
      addTrigrams(arNorm);
      if (arStripped !== arNorm) addTrigrams(arStripped);
      if (zghNorm) addTrigrams(zghNorm);

      for (const pc of entry.postcodes ?? []) {
        addPosting(this.byPostcode, normalizeDigits(pc), i);
      }

      for (const alias of entry.aliases ?? []) {
        const norm = normalizeAny(alias);
        aliasesNorm.push(norm);
        if (/^\d{5}$/.test(norm)) {
          addPosting(this.byPostcode, norm, i);
        } else {
          addPosting(this.byAlias, norm, i);
          if (!isArabic(alias) && !isTifinagh(alias)) {
            addSkel(alias);
          }
          addTrigrams(norm);
        }
      }

      // Logarithmic population boost (0 .. ~0.12) keeps major cities above tiny homonyms
      const popBoost = Math.min(0.12, Math.log10(Math.max(10, entry.pop)) * 0.018);
      // Slight preference for urban communes over rural homonyms
      const urbanBonus = entry.level === "commune" && entry.type === "urban" ? 0.025 : 0;

      this.items[i] = {
        idx: i,
        entry,
        frNorm,
        arNorm,
        arStripped,
        zghNorm,
        skeletons: [...skeletonSet],
        aliasesNorm,
        popBoost: popBoost + urbanBonus,
        levelBoost: LEVEL_BOOST[entry.level],
      };
    }
  }

  get size(): number {
    return this.items.length;
  }

  /** Direct O(1) lookup by official HCP code (e.g. "06", "06.141", "06.141.01.0"). */
  getByCode(code: string): GazetteerEntry | null {
    const idx = this.byCode.get(code.trim().toLowerCase());
    return idx === undefined ? null : this.items[idx]!.entry;
  }

  /** Search Morocco places across Arabic, French, Tifinagh, Arabizi, postcodes, and typos. */
  search(query: string, options: SearchOptions = {}): SearchResult[] {
    const raw = query.trim();
    if (!raw) return [];

    const limit = options.limit ?? 8;
    const minScore = options.minScore ?? 0.35;
    const levelSet = options.levels ? new Set(options.levels) : null;
    const digits = normalizeDigits(raw);

    const matchesFilter = (e: GazetteerEntry): boolean => {
      if (levelSet && !levelSet.has(e.level)) return false;
      if (options.regionCode && e.code !== options.regionCode && e.parentRegion !== options.regionCode) {
        return false;
      }
      if (
        options.provinceCode &&
        e.code !== options.provinceCode &&
        e.parentProvince !== options.provinceCode
      ) {
        return false;
      }
      return true;
    };

    // 1. Exact HCP code match
    const codeIdx = this.byCode.get(raw.toLowerCase());
    if (codeIdx !== undefined) {
      const item = this.items[codeIdx]!;
      if (matchesFilter(item.entry)) {
        return [{ entry: item.entry, score: 1.0, matchKind: "code", matchedTerm: item.entry.code }];
      }
    }

    const qArabic = isArabic(raw);
    const qTifinagh = isTifinagh(raw);
    const qPostcode = /^\d{5}$/.test(digits);
    const qNorm = qTifinagh
      ? normalizeTifinagh(raw)
      : qArabic
        ? normalizeArabic(raw)
        : normalizeLatin(raw);
    const qStripped = qArabic ? stripArabicArticle(raw) : stripDarijaPrefix(raw);
    const qSkel = !qArabic && !qTifinagh ? latinPhoneticSkeleton(raw) : "";
    const qSkelStripped = !qArabic && !qTifinagh ? latinPhoneticSkeleton(qStripped) : "";

    const candidates = new Set<number>();
    const addList = (list: number[] | undefined) => {
      if (!list) return;
      for (let i = 0; i < list.length; i++) candidates.add(list[i]!);
    };

    if (qPostcode) {
      addList(this.byPostcode.get(digits));
    }

    addList(this.byExact.get(qNorm));
    addList(this.byExact.get(qStripped));
    addList(this.byAlias.get(qNorm));
    addList(this.byAlias.get(qStripped));
    if (qSkel) addList(this.bySkeleton.get(qSkel));
    if (qSkelStripped) addList(this.bySkeleton.get(qSkelStripped));

    // Prefix / trigram candidate gathering when few exact hits exist
    if (candidates.size < limit * 4) {
      const trigramCounts = new Map<number, number>();
      const grams = new Set([...charTrigrams(qNorm), ...(qStripped !== qNorm ? charTrigrams(qStripped) : [])]);
      for (const tg of grams) {
        const list = this.byTrigram.get(tg);
        if (!list) continue;
        for (let i = 0; i < list.length; i++) {
          const id = list[i]!;
          trigramCounts.set(id, (trigramCounts.get(id) ?? 0) + 1);
        }
      }
      const threshold = grams.size <= 3 ? 1 : Math.max(1, Math.floor(grams.size * 0.25));
      for (const [id, count] of trigramCounts) {
        if (count >= threshold) candidates.add(id);
      }
    }

    // Short query fallback (e.g. "tg", "bm", "fs") ensures prefix/alias hits aren't missed
    if (candidates.size === 0 && qNorm.length <= 3 && !qPostcode) {
      for (let i = 0; i < this.items.length; i++) {
        const it = this.items[i]!;
        if (
          it.frNorm.startsWith(qNorm) ||
          it.arNorm.startsWith(qNorm) ||
          it.zghNorm.startsWith(qNorm) ||
          it.aliasesNorm.some((a) => a.startsWith(qNorm))
        ) {
          candidates.add(i);
        }
      }
    }

    const results: SearchResult[] = [];
    for (const id of candidates) {
      const item = this.items[id]!;
      if (!matchesFilter(item.entry)) continue;

      let bestScore = 0;
      let bestKind: MatchKind = "fuzzy";
      let matchedTerm = item.entry.fr;

      const consider = (score: number, kind: MatchKind, term: string) => {
        if (score > bestScore) {
          bestScore = score;
          bestKind = kind;
          matchedTerm = term;
        }
      };

      if (qPostcode && item.entry.postcodes?.includes(digits)) {
        consider(0.97, "postcode", digits);
      }

      if (qTifinagh) {
        if (item.zghNorm === qNorm) consider(1.0, "exact", item.entry.zgh ?? item.entry.fr);
        else if (item.zghNorm.startsWith(qNorm) && qNorm.length >= 2) {
          consider(0.84 + 0.1 * (qNorm.length / item.zghNorm.length), "prefix", item.entry.zgh ?? item.entry.fr);
        } else if (item.zghNorm) {
          const d = damerauLevenshtein(qNorm, item.zghNorm);
          const sim = 1 - d / Math.max(qNorm.length, item.zghNorm.length);
          if (sim >= 0.5) consider(sim * 0.85, "fuzzy", item.entry.zgh ?? item.entry.fr);
        }
      } else if (qArabic) {
        if (item.arNorm === qNorm) consider(1.0, "exact", item.entry.ar);
        else if (item.arStripped === qStripped && qStripped.length >= 2) {
          consider(0.97, "exact", item.entry.ar);
        } else if (item.arNorm.startsWith(qNorm) || item.arStripped.startsWith(qStripped)) {
          const base = Math.max(item.arNorm.length, 1);
          consider(0.82 + 0.1 * (qNorm.length / base), "prefix", item.entry.ar);
        } else {
          const d = Math.min(
            damerauLevenshtein(qNorm, item.arNorm),
            damerauLevenshtein(qStripped, item.arStripped)
          );
          const denom = Math.max(qStripped.length, item.arStripped.length, 1);
          const sim = 1 - d / denom;
          if (sim >= 0.55) consider(sim * 0.88, "fuzzy", item.entry.ar);
        }
      } else {
        // Exact FR match
        if (item.frNorm === qNorm) consider(1.0, "exact", item.entry.fr);
        else if (item.frNorm === qStripped) consider(0.96, "exact", item.entry.fr);

        // Exact alias / slang match (e.g. "casa", "kesh", "tg", "l3ayoun", "da5la")
        for (let a = 0; a < item.aliasesNorm.length; a++) {
          const al = item.aliasesNorm[a]!;
          if (al === qNorm || al === qStripped) {
            consider(0.96, "alias", item.entry.aliases![a]!);
          } else if (qNorm.length >= 3 && al.startsWith(qNorm)) {
            consider(0.8 + 0.1 * (qNorm.length / al.length), "prefix", item.entry.aliases![a]!);
          }
        }

        // Phonetic Arabizi/Darija skeleton match
        if (qSkel.length >= 2) {
          for (const sk of item.skeletons) {
            if (sk === qSkel || (qSkelStripped && sk === qSkelStripped)) {
              consider(0.91, "phonetic", item.entry.fr);
            } else if (qSkel.length >= 3 && sk.startsWith(qSkel)) {
              consider(0.76 + 0.08 * (qSkel.length / sk.length), "prefix", item.entry.fr);
            }
          }
        }

        // French prefix match
        if (qNorm.length >= 2 && item.frNorm.startsWith(qNorm)) {
          consider(0.82 + 0.1 * (qNorm.length / item.frNorm.length), "prefix", item.entry.fr);
        } else if (qNorm.length >= 3 && item.frNorm.includes(` ${qNorm}`)) {
          consider(0.74, "prefix", item.entry.fr);
        }

        // Fuzzy typo tolerance via Damerau-Levenshtein
        if (bestScore < 0.88 && qNorm.length >= 3) {
          const targetList = [item.frNorm, ...item.aliasesNorm.filter((a) => !/^\d{5}$/.test(a))];
          for (const target of targetList) {
            if (Math.abs(target.length - qNorm.length) > Math.max(2, Math.floor(qNorm.length * 0.4))) {
              continue;
            }
            const d = damerauLevenshtein(qNorm, target);
            const denom = Math.max(qNorm.length, target.length);
            const sim = 1 - d / denom;
            if (sim >= 0.6) {
              consider(sim * 0.84, "fuzzy", item.entry.fr);
            }
          }
          if (bestScore < 0.72 && qSkel.length >= 3) {
            for (const sk of item.skeletons) {
              if (Math.abs(sk.length - qSkel.length) > 2) continue;
              const d = damerauLevenshtein(qSkel, sk);
              const sim = 1 - d / Math.max(qSkel.length, sk.length);
              if (sim >= 0.65) {
                consider(sim * 0.8, "fuzzy", item.entry.fr);
              }
            }
          }
        }
      }

      if (bestScore <= 0) continue;
      // Blend match quality with mild population & admin-level prior
      const finalScore = Math.min(
        1,
        bestScore * 0.9 + item.popBoost * 0.7 + item.levelBoost * 0.04
      );
      if (finalScore >= minScore) {
        results.push({
          entry: item.entry,
          score: Number(finalScore.toFixed(4)),
          matchKind: bestKind,
          matchedTerm,
        });
      }
    }

    results.sort((a, b) => b.score - a.score || b.entry.pop - a.entry.pop);
    return results.slice(0, limit);
  }

  /** Normalize an array of messy city/region strings (e.g. from CSV/COD orders). */
  normalizeBatch(
    inputs: readonly string[],
    options: Omit<SearchOptions, "limit"> = {}
  ): BatchNormalizeReport {
    const rows: BatchMatchRow[] = new Array(inputs.length);
    let matched = 0;
    const minScore = options.minScore ?? 0.5;
    for (let i = 0; i < inputs.length; i++) {
      const input = inputs[i]!;
      const hits = this.search(input, { ...options, limit: 1, minScore });
      const match = hits[0] ?? null;
      if (match) matched++;
      rows[i] = { input, match };
    }
    const total = inputs.length;
    return {
      total,
      matched,
      unmatched: total - matched,
      matchRate: total === 0 ? 0 : Number((matched / total).toFixed(4)),
      rows,
    };
  }
}

export * from "./normalize.js";
