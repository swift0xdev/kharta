/**
 * Text Normalization, Levenshtein Fuzzy Matching & Darija COD Message Hygiene Utilities.
 */

const ARABIC_DIACRITICS_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

/**
 * Normalize Arabic text by stripping tashkeel/tatweel and unifying Alef/Ta-Marbouta/Alef-Maqsura.
 */
export function normalizeArabicText(input: string): string {
  return input
    .replace(ARABIC_DIACRITICS_RE, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Normalize Latin / French / Arabizi text into a lowercase accent-free ASCII comparison form.
 */
export function foldLatinDiacritics(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’`\-–—_.,/()]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Classical Levenshtein edit distance (bounded DP matrix).
 */
export function levenshteinDistance(a: string, b: string): number {
  const s = a.toLowerCase();
  const t = b.toLowerCase();
  if (s === t) return 0;
  if (s.length === 0) return t.length;
  if (t.length === 0) return s.length;

  let prev = Array.from({ length: t.length + 1 }, (_, i) => i);
  for (let i = 1; i <= s.length; i++) {
    const cur = [i];
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      cur[j] = Math.min(
        (cur[j - 1] ?? 0) + 1,
        (prev[j] ?? 0) + 1,
        (prev[j - 1] ?? 0) + cost
      );
    }
    prev = cur;
  }
  return prev[t.length] ?? 0;
}

/**
 * Normalized fuzzy similarity ratio in [0..1].
 */
export function fuzzySimilarity(a: string, b: string): number {
  const na = foldLatinDiacritics(a);
  const nb = foldLatinDiacritics(b);
  const maxLen = Math.max(na.length, nb.length);
  if (maxLen === 0) return 1;
  return Math.round((1 - levenshteinDistance(na, nb) / maxLen) * 1000) / 1000;
}

/**
 * Rank candidate Moroccan strings against a typo-prone query.
 */
export function rankFuzzyMatches(
  query: string,
  candidates: readonly string[],
  limit = 5
): readonly { readonly candidate: string; readonly score: number }[] {
  return candidates
    .map((candidate) => ({ candidate, score: fuzzySimilarity(query, candidate) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, limit));
}

/**
 * Tokenize a mixed Arabic/Latin/Arabizi sentence cleanly while preserving phone & digit tokens.
 */
export function tokenizeMoroccanText(text: string): readonly string[] {
  return text
    .split(/[\s,;:!?.،؛؟"()[\]{}]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

/**
 * Detect spam/bot-like COD messages (excessive caps, link flooding, repetitive characters, fake digits).
 */
export function scoreMessageSpamSignals(text: string): {
  readonly spamScore: number;
  readonly isSuspicious: boolean;
  readonly flags: readonly string[];
} {
  const flags: string[] = [];
  let score = 0;

  if (/(https?:\/\/|t\.me\/|bit\.ly)/i.test(text)) {
    score += 35;
    flags.push("external_link");
  }
  if (/(.)\1{5,}/.test(text)) {
    score += 20;
    flags.push("char_repetition");
  }
  const letters = text.replace(/[^a-zA-Z]/g, "");
  const uppers = text.replace(/[^A-Z]/g, "");
  if (letters.length >= 10 && uppers.length / letters.length > 0.75) {
    score += 20;
    flags.push("excessive_caps");
  }
  if (/(000000|111111|1234567)/.test(text.replace(/\s+/g, ""))) {
    score += 30;
    flags.push("placeholder_digits");
  }
  const tokens = tokenizeMoroccanText(text);
  if (tokens.length === 1 && tokens[0]!.length <= 2) {
    score += 15;
    flags.push("ultra_short");
  }

  const finalScore = Math.min(100, score);
  return { spamScore: finalScore, isSuspicious: finalScore >= 50, flags };
}
