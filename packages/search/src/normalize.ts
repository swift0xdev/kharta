/**
 * Multi-script normalization & phonetic skeleton utilities tailored for Morocco:
 * Arabic, French, Tifinagh (Tamazight), Darija/Arabizi (2/3/5/7/8/9), and postcodes.
 */

const ARABIC_DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED\u0640]/g;
const LATIN_DIACRITICS = /[\u0300-\u036f]/g;
const TIFINAGH_RANGE = /[\u2D30-\u2D7F]/;
const ARABIC_RANGE = /[\u0600-\u06FF]/;
const ARABIC_INDIC_DIGITS = /[\u0660-\u0669]/g;
const EXTENDED_ARABIC_DIGITS = /[\u06F0-\u06F9]/g;

/** Convert Arabic-Indic / Persian numerals to ASCII digits. */
export function normalizeDigits(input: string): string {
  return input
    .replace(ARABIC_INDIC_DIGITS, (ch) => String(ch.charCodeAt(0) - 0x0660))
    .replace(EXTENDED_ARABIC_DIGITS, (ch) => String(ch.charCodeAt(0) - 0x06f0));
}

export function isTifinagh(input: string): boolean {
  return TIFINAGH_RANGE.test(input);
}

export function isArabic(input: string): boolean {
  return ARABIC_RANGE.test(input);
}

/** Normalize Arabic script for fuzzy/exact matching. */
export function normalizeArabic(input: string): string {
  return normalizeDigits(input)
    .replace(ARABIC_DIACRITICS, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[-_'’`.,/()[\]]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Strip leading Arabic definite article ("ال") per token for looser matching. */
export function stripArabicArticle(input: string): string {
  return normalizeArabic(input)
    .split(" ")
    .map((tok) => (tok.length > 3 && tok.startsWith("ال") ? tok.slice(2) : tok))
    .join(" ");
}

/** Normalize Tifinagh script while preserving base letters. */
export function normalizeTifinagh(input: string): string {
  return input
    .replace(/\u2D6F/g, "") // labialization mark ⵯ
    .replace(/[-_'’`.,/()[\]]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Strip French/Latin diacritics, punctuation, and administrative prefixes. */
export function normalizeLatin(input: string): string {
  return normalizeDigits(input)
    .toLowerCase()
    .normalize("NFD")
    .replace(LATIN_DIACRITICS, "")
    .replace(/['’`\-_/.,()[\]]+/g, " ")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Detect script and apply the matching normalizer. */
export function normalizeAny(input: string): string {
  if (isTifinagh(input)) return normalizeTifinagh(input);
  if (isArabic(input)) return normalizeArabic(input);
  return normalizeLatin(input);
}

/**
 * Transliterate Moroccan Arabizi/Darija digits and French spelling variants
 * into a compact consonant/vowel phonetic skeleton.
 * Note: Standalone 5-digit strings (postcodes) bypass digit transliteration.
 */
export function latinPhoneticSkeleton(input: string): string {
  const norm = normalizeLatin(input);
  if (/^\d{5}$/.test(norm)) return norm;
  let s = norm
    .replace(/^(commune|province|prefecture|cercle|arrondissement|ville)\s+(de|d|du)?\s*/g, "")
    // Arabizi numeral mapping (Moroccan Darija conventions)
    .replace(/3/g, "a")
    .replace(/7/g, "h")
    .replace(/9/g, "q")
    .replace(/5/g, "kh")
    .replace(/8/g, "gh")
    .replace(/2/g, "a")
    // Digraph normalization
    .replace(/sch|sh|ch/g, "s")
    .replace(/kh/g, "x")
    .replace(/gh/g, "g")
    .replace(/ph/g, "f")
    .replace(/ou|oo|uu|w/g, "u")
    .replace(/ee|ii|y/g, "i")
    .replace(/q|k|c(?=[aou]|\b)/g, "k")
    .replace(/c(?=[ei])/g, "s")
    .replace(/z/g, "s")
    .replace(/dj/g, "j")
    .replace(/v/g, "b")
    .replace(/p/g, "b")
    .replace(/t/g, "t")
    .replace(/\b(?:al|el|la|le|les|des|de)\s+/g, "")
    .replace(/\s+/g, "")
    // Collapse consecutive duplicate characters (e.g., rr -> r, ll -> l)
    .replace(/(.)\1+/g, "$1");
  // Drop trailing silent French 'e' on longer words
  if (s.length > 4 && s.endsWith("e")) s = s.slice(0, -1);
  return s;
}

/**
 * Strip leading Moroccan Darija/Arabic definite article "l" before consonant
 * (e.g. "l3ayoun" -> "3ayoun", "lhoceima" -> "hoceima", "ldar" -> "dar").
 */
export function stripDarijaPrefix(input: string): string {
  const norm = normalizeLatin(input);
  if (norm.length > 4 && /^l[bcdfghjklmnpqrstvwxyz235789]/.test(norm)) {
    return norm.slice(1);
  }
  return norm;
}

/** Generate character n-grams (padded with boundary markers) for fast candidate lookup. */
export function charTrigrams(text: string): string[] {
  const compact = text.replace(/\s+/g, "");
  if (compact.length === 0) return [];
  if (compact.length <= 2) return [compact];
  const padded = `^${compact}$`;
  const out: string[] = [];
  for (let i = 0; i <= padded.length - 3; i++) {
    out.push(padded.slice(i, i + 3));
  }
  return out;
}

/** Optimal String Alignment (restricted Damerau-Levenshtein) edit distance. */
export function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  if (a === b) return 0;

  const dp = new Int32Array((m + 1) * (n + 1));
  const stride = n + 1;
  for (let i = 0; i <= m; i++) dp[i * stride] = i;
  for (let j = 0; j <= n; j++) dp[j] = j;

  for (let i = 1; i <= m; i++) {
    const ai = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const bj = b.charCodeAt(j - 1);
      const cost = ai === bj ? 0 : 1;
      let val = Math.min(
        dp[(i - 1) * stride + j]! + 1,
        dp[i * stride + (j - 1)]! + 1,
        dp[(i - 1) * stride + (j - 1)]! + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        ai === b.charCodeAt(j - 2) &&
        a.charCodeAt(i - 2) === bj
      ) {
        val = Math.min(val, dp[(i - 2) * stride + (j - 2)]! + cost);
      }
      dp[i * stride + j] = val;
    }
  }
  return dp[m * stride + n]!;
}
