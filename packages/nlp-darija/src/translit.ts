import {
  AR_TO_ARABIZI,
  ARABIZI_DIGIT_TO_AR,
  ARABIZI_DIGRAPH_TO_AR,
  DARIJA_GLOSSARY,
  TIFINAGH_TO_LATIN,
  type DarijaGlossaryEntry,
} from "./lexicon.js";

const ARABIC_DIACRITICS = /[\u064B-\u065F\u0670\u0640]/g;

/** Remove Arabic diacritics (tashkeel), tatweel, and unify alef/ya/ta-marbuta forms. */
export function normalizeArabic(text: string): string {
  return text
    .replace(ARABIC_DIACRITICS, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/گ|ڭ/g, "ك")
    .replace(/پ/g, "ب")
    .replace(/ڤ/g, "ف")
    .replace(/\s+/g, " ")
    .trim();
}

/** Remove Latin diacritics and collapse whitespace for matching. */
export function normalizeLatin(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’'`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const GLOSSARY_ARABIZI_MAP: ReadonlyMap<string, DarijaGlossaryEntry> = new Map(
  DARIJA_GLOSSARY.map((e) => [normalizeLatin(e.arabizi), e])
);

const GLOSSARY_AR_MAP: ReadonlyMap<string, DarijaGlossaryEntry> = new Map(
  DARIJA_GLOSSARY.map((e) => [normalizeArabic(e.ar), e])
);

const EXTRA_ARABIZI_TOKEN_MAP: Readonly<Record<string, string>> = {
  dh: "درهم",
  dhs: "دراهم",
  mad: "درهم",
  imm: "عمارة",
  im: "عمارة",
  bd: "شارع",
  blvd: "شارع",
  av: "شارع",
  ave: "شارع",
  rue: "زنقة",
  hay: "حي",
  qt: "حي",
  apt: "شقة",
  appt: "شقة",
  etg: "طابق",
  res: "إقامة",
  casa: "الدار البيضاء",
  casablanca: "الدار البيضاء",
  maarif: "المعاريف",
  rabat: "الرباط",
  marrakech: "مراكش",
  kech: "مراكش",
  tanger: "طنجة",
  fes: "فاس",
  agadir: "أكادير",
  oujda: "وجدة",
  meknes: "مكناس",
  kenitra: "القنيطرة",
  tetouan: "تطوان",
  dakhla: "الداخلة",
  laayoune: "العيون",
  mohammed: "محمد",
  mohamed: "محمد",
  commande: "طلبية",
  livraison: "التوصيل",
  colis: "طرد",
};

/** Convert a Latin/Arabizi token or phrase to Arabic script using glossary + phonetic rules. */
export function arabiziToArabic(input: string): string {
  const words = input.trim().split(/(\s+|[.,!?;:()]+)/);
  const out: string[] = [];

  for (let wIdx = 0; wIdx < words.length; wIdx++) {
    const token = words[wIdx]!;
    if (!token || /^\s+$/.test(token) || /^[.,!?;:()]+$/.test(token)) {
      out.push(token);
      continue;
    }
    const lower = normalizeLatin(token);
    // Preserve pure numbers (including single-digit quantities like "2 hbat") and phone numbers.
    if (/^\+?\d+$/.test(token)) {
      out.push(token);
      continue;
    }
    // Roman numeral "V" following Mohammed/Hassan ("Mohammed V" -> "محمد الخامس").
    if (lower === "v" && wIdx >= 2) {
      const prevWord = normalizeLatin(words[wIdx - 2] ?? "");
      if (prevWord === "mohammed" || prevWord === "mohamed") {
        out.push("الخامس");
        continue;
      }
    }
    const exactExtra = EXTRA_ARABIZI_TOKEN_MAP[lower];
    if (exactExtra) {
      out.push(exactExtra);
      continue;
    }
    const exact = GLOSSARY_ARABIZI_MAP.get(lower);
    if (exact) {
      out.push(exact.ar);
      continue;
    }

    let s = lower;
    // Handle Darija definite article prefix "l-" or "el-".
    let prefix = "";
    if (/^(el|al)-/.test(s)) {
      prefix = "ال";
      s = s.slice(3);
    } else if (/^l-/.test(s)) {
      prefix = "ال";
      s = s.slice(2);
    }

    let converted = "";
    let i = 0;
    while (i < s.length) {
      let matched = false;
      for (const [latin, ar] of ARABIZI_DIGRAPH_TO_AR) {
        if (s.startsWith(latin, i)) {
          converted += ar;
          i += latin.length;
          matched = true;
          break;
        }
      }
      if (matched) continue;
      const ch = s[i]!;
      const digitAr = ARABIZI_DIGIT_TO_AR[ch];
      if (digitAr) {
        converted += digitAr;
        i += 1;
        continue;
      }
      switch (ch) {
        case "a": converted += i === 0 || i === s.length - 1 ? "ا" : "ا"; break;
        case "b": converted += "ب"; break;
        case "c": converted += s[i + 1] === "e" || s[i + 1] === "i" ? "س" : "ك"; break;
        case "d": converted += "د"; break;
        case "e": converted += i === s.length - 1 ? "ة" : ""; break;
        case "f": converted += "ف"; break;
        case "g": converted += "ك"; break;
        case "h": converted += "ه"; break;
        case "i": converted += "ي"; break;
        case "j": converted += "ج"; break;
        case "k": converted += "ك"; break;
        case "l": converted += "ل"; break;
        case "m": converted += "م"; break;
        case "n": converted += "ن"; break;
        case "o": converted += "و"; break;
        case "p": converted += "ب"; break;
        case "q": converted += "ق"; break;
        case "r": converted += "ر"; break;
        case "s": converted += "س"; break;
        case "t": converted += "ت"; break;
        case "u": converted += "و"; break;
        case "v": converted += "ف"; break;
        case "w": converted += "و"; break;
        case "x": converted += "كس"; break;
        case "y": converted += "ي"; break;
        case "z": converted += "ز"; break;
        default: converted += ch; break;
      }
      // Collapse doubled identical Arabic consonants (shadda simplified).
      if (converted.length >= 2 && converted[converted.length - 1] === converted[converted.length - 2]) {
        converted = converted.slice(0, -1);
      }
      i += 1;
    }
    out.push(prefix + converted);
  }
  return out.join("");
}

/** Convert Arabic script to readable Moroccan Arabizi using glossary + rule map. */
export function arabicToArabizi(input: string): string {
  const words = input.trim().split(/(\s+|[.,!?;:()،؟؛]+)/);
  const out: string[] = [];

  for (const token of words) {
    if (!token || /^\s+$/.test(token)) {
      out.push(token);
      continue;
    }
    if (token === "،") { out.push(","); continue; }
    if (token === "؟") { out.push("?"); continue; }
    if (token === "؛") { out.push(";"); continue; }
    if (/^[.,!?;:()]+$/.test(token)) { out.push(token); continue; }

    const norm = normalizeArabic(token);
    const exact = GLOSSARY_AR_MAP.get(norm);
    if (exact) {
      out.push(exact.arabizi);
      continue;
    }

    let res = "";
    let body = token.replace(ARABIC_DIACRITICS, "");
    if (body.startsWith("ال") && body.length > 3) {
      res += "l";
      body = body.slice(2);
    }
    for (let i = 0; i < body.length; i++) {
      const ch = body[i]!;
      const mapped = AR_TO_ARABIZI[ch];
      if (mapped !== undefined) {
        if (ch === "ا" && i === 0) res += "a";
        else if (ch === "ة" && i < body.length - 1) res += "t";
        else res += mapped;
      } else {
        res += ch;
      }
    }
    out.push(res);
  }
  return out.join("");
}

/** Transliterate Neo-Tifinagh (Tamazight) Unicode text to Latin/Arabizi. */
export function tifinaghToLatin(input: string): string {
  let out = "";
  for (const ch of input) {
    const mapped = TIFINAGH_TO_LATIN[ch];
    out += mapped !== undefined ? mapped : ch;
  }
  return out.replace(/\s+/g, " ").trim();
}

/**
 * Compute a phonetic Moroccan skeleton key that collapses Arabizi, French, Arabic, and
 * Tifinagh variants of the same place or word into one comparable key.
 */
export function phoneticSkeleton(input: string): string {
  let s = input.trim();
  if (/[\u2D30-\u2D7F]/.test(s)) s = tifinaghToLatin(s);
  if (/[\u0600-\u06FF]/.test(s)) s = arabicToArabizi(s);
  s = normalizeLatin(s)
    .replace(/^(al|el|l)[-\s]+/, "")
    .replace(/ou|oo|w/g, "u")
    .replace(/tch|tsh/g, "c")
    .replace(/ch|sh/g, "c")
    .replace(/kh|5/g, "x")
    .replace(/gh|4/g, "g")
    .replace(/ph/g, "f")
    .replace(/9|8|q/g, "k")
    .replace(/7/g, "h")
    .replace(/3/g, "a")
    .replace(/2/g, "")
    .replace(/6/g, "t")
    .replace(/z|s/g, "s")
    .replace(/y|ee|ii/g, "i")
    .replace(/[^a-z0-9]/g, "")
    .replace(/(.)\1+/g, "$1")
    .replace(/[aeiou]/g, "");
  return s;
}

/** Classic Levenshtein edit distance (optimized two-row DP). */
export function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const n = b.length;
  let prev = new Array<number>(n + 1);
  let curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const del = prev[j]! + 1;
      const ins = curr[j - 1]! + 1;
      const sub = prev[j - 1]! + cost;
      curr[j] = Math.min(del, ins, sub);
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[n]!;
}

/** Check whether two Moroccan strings match phonetically (supports Arabizi <-> Arabic <-> Tifinagh). */
export function arabiziMatch(a: string, b: string, maxEditRatio = 0.25): boolean {
  if (!a || !b) return false;
  const na = normalizeLatin(a);
  const nb = normalizeLatin(b);
  if (na === nb) return true;
  if (normalizeArabic(a) === normalizeArabic(b) && /[\u0600-\u06FF]/.test(a)) return true;
  const sa = phoneticSkeleton(a);
  const sb = phoneticSkeleton(b);
  if (!sa || !sb) return false;
  if (sa === sb) return true;
  if (sa.includes(sb) || sb.includes(sa)) return Math.min(sa.length, sb.length) >= 3;
  const dist = editDistance(sa, sb);
  const denom = Math.max(sa.length, sb.length);
  return dist / denom <= maxEditRatio;
}

/** Lookup a Darija glossary entry in either Arabizi, Arabic, French, or English. */
export function lookupDarijaTerm(term: string): DarijaGlossaryEntry | undefined {
  const nl = normalizeLatin(term);
  const na = normalizeArabic(term);
  return (
    GLOSSARY_ARABIZI_MAP.get(nl) ??
    GLOSSARY_AR_MAP.get(na) ??
    DARIJA_GLOSSARY.find(
      (e) => normalizeLatin(e.fr) === nl || normalizeLatin(e.en) === nl
    )
  );
}
