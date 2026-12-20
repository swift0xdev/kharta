import { DARIJA_AR_MARKERS, DARIJA_MARKERS, FRENCH_MARKERS } from "./lexicon.js";
import { normalizeArabic, normalizeLatin } from "./translit.js";

export type MoroccanLanguageLabel =
  | "darija-latin"
  | "darija-arabic"
  | "french"
  | "arabic-msa"
  | "tifinagh"
  | "code-switched"
  | "english"
  | "unknown";

export interface LanguageDetectionResult {
  readonly primary: MoroccanLanguageLabel;
  readonly confidence: number;
  readonly isCodeSwitched: boolean;
  readonly scripts: {
    readonly latin: number;
    readonly arabic: number;
    readonly tifinagh: number;
    readonly digits: number;
    readonly arabiziDigits: number;
  };
  readonly scores: Readonly<Record<Exclude<MoroccanLanguageLabel, "code-switched" | "unknown">, number>>;
}

const ENGLISH_MARKERS: ReadonlySet<string> = new Set([
  "the", "and", "please", "order", "delivery", "address", "hello", "hi", "thanks",
  "thank", "you", "want", "cancel", "confirm", "tomorrow", "today", "price",
  "much", "how", "where", "when", "change", "phone", "number", "return", "refund",
  "my", "your", "this", "that", "not", "yes", "no", "with", "near", "building",
]);

const MSA_MARKERS: ReadonlySet<string> = new Set([
  "اريد", "الرجاء", "من", "فضلك", "شكرا", "مرحبا", "السلام", "عليكم", "الطلب",
  "توصيل", "العنوان", "المدينه", "الحي", "رقم", "الهاتف", "الغاء", "تاكيد",
  "تعديل", "تاجيل", "غدا", "اليوم", "السعر", "كم", "ثمن", "استرجاع", "مكسور",
  "تاخر", "لم", "يصل", "هذا", "هذه", "في", "الي", "علي", "مع", "هل", "يمكن",
]);

/** Detect script composition and Moroccan language / code-switching profile of text. */
export function detectMoroccanLanguage(input: string): LanguageDetectionResult {
  const text = input.trim();
  const emptyScores = {
    "darija-latin": 0,
    "darija-arabic": 0,
    french: 0,
    "arabic-msa": 0,
    tifinagh: 0,
    english: 0,
  };
  if (!text) {
    return {
      primary: "unknown",
      confidence: 0,
      isCodeSwitched: false,
      scripts: { latin: 0, arabic: 0, tifinagh: 0, digits: 0, arabiziDigits: 0 },
      scores: emptyScores,
    };
  }

  let latin = 0;
  let arabic = 0;
  let tifinagh = 0;
  let digits = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    if ((cp >= 0x41 && cp <= 0x5a) || (cp >= 0x61 && cp <= 0x7a) || (cp >= 0xc0 && cp <= 0x024f)) latin++;
    else if (cp >= 0x0600 && cp <= 0x06ff) arabic++;
    else if (cp >= 0x2d30 && cp <= 0x2d7f) tifinagh++;
    else if (cp >= 0x30 && cp <= 0x39) digits++;
  }

  // Count Arabizi consonant-digits embedded inside Latin tokens (e.g. b3it, 3afak, 7da, zen9a).
  const arabiziMatches = text.match(/(?:[a-z][2356789]|[2356789][a-z])/gi) ?? [];
  const arabiziDigits = arabiziMatches.length;

  const totalLetters = latin + arabic + tifinagh || 1;
  const scores = { ...emptyScores };

  // Script priors
  scores.tifinagh += (tifinagh / totalLetters) * 1.4;
  if (arabiziDigits > 0) scores["darija-latin"] += Math.min(0.95, 0.35 + arabiziDigits * 0.25);

  const tokens = text
    .split(/[\s,.;:!?()،؟؛"'/\\\-]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  for (const raw of tokens) {
    if (/[\u0600-\u06FF]/.test(raw)) {
      const normAr = normalizeArabic(raw);
      if (DARIJA_AR_MARKERS.has(raw) || DARIJA_AR_MARKERS.has(normAr)) scores["darija-arabic"] += 0.55;
      else if (MSA_MARKERS.has(normAr)) scores["arabic-msa"] += 0.45;
      else if (normAr.startsWith("ما") && normAr.endsWith("ش")) scores["darija-arabic"] += 0.65;
      else if (normAr.startsWith("ب") || normAr.startsWith("ت") || normAr.startsWith("ك")) {
        scores["arabic-msa"] += 0.08;
        scores["darija-arabic"] += 0.08;
      } else {
        scores["arabic-msa"] += 0.12;
      }
      continue;
    }
    if (/[\u2D30-\u2D7F]/.test(raw)) {
      scores.tifinagh += 0.45;
      continue;
    }
    const normLat = normalizeLatin(raw);
    if (DARIJA_MARKERS.has(normLat)) scores["darija-latin"] += 0.6;
    if (FRENCH_MARKERS.has(normLat)) scores.french += 0.45;
    if (ENGLISH_MARKERS.has(normLat)) scores.english += 0.42;
    if (/[éèêëàâùûôîïç]/i.test(raw)) scores.french += 0.25;
  }

  // Normalize to [0, 1] relative share.
  const sum = Object.values(scores).reduce((a, b) => a + b, 0);
  if (sum <= 0) {
    return {
      primary: "unknown",
      confidence: 0,
      isCodeSwitched: false,
      scripts: { latin, arabic, tifinagh, digits, arabiziDigits },
      scores: emptyScores,
    };
  }
  const normalized = {
    "darija-latin": Number((scores["darija-latin"] / sum).toFixed(3)),
    "darija-arabic": Number((scores["darija-arabic"] / sum).toFixed(3)),
    french: Number((scores.french / sum).toFixed(3)),
    "arabic-msa": Number((scores["arabic-msa"] / sum).toFixed(3)),
    tifinagh: Number((scores.tifinagh / sum).toFixed(3)),
    english: Number((scores.english / sum).toFixed(3)),
  };

  const ranked = (Object.entries(normalized) as Array<[keyof typeof normalized, number]>).sort(
    (a, b) => b[1] - a[1]
  );
  const top = ranked[0]!;
  const second = ranked[1]!;

  // Code-switching fires when two distinct languages each hold meaningful share OR mixed scripts exist.
  const mixedScripts =
    (latin > 2 && arabic > 2) ||
    (latin > 2 && tifinagh > 1) ||
    (arabic > 2 && tifinagh > 1);
  const isCodeSwitched =
    mixedScripts ||
    (top[1] >= 0.25 &&
      second[1] >= 0.22 &&
      !(top[0] === "darija-arabic" && second[0] === "arabic-msa") &&
      !(top[0] === "arabic-msa" && second[0] === "darija-arabic"));

  return {
    primary: isCodeSwitched ? "code-switched" : top[0],
    confidence: Number((isCodeSwitched ? Math.min(1, top[1] + second[1]) : top[1]).toFixed(3)),
    isCodeSwitched,
    scripts: { latin, arabic, tifinagh, digits, arabiziDigits },
    scores: normalized,
  };
}
