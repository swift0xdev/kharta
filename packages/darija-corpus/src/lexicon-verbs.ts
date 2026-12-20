/**
 * Core Moroccan Darija Verb Dictionary & Morphological Conjugator (`ka-` habitual/present,
 * `ghadi` future, `ma-...-ch` negation).
 */

export interface DarijaVerb {
  readonly id: string;
  readonly root: string;
  readonly past3ms: string;
  readonly presentStem: string;
  readonly ar: string;
  readonly fr: string;
  readonly en: string;
}

export const DARIJA_CORE_VERBS: readonly DarijaVerb[] = [
  { id: "mcha", root: "m-ch-y", past3ms: "mcha", presentStem: "mchi", ar: "مشى", fr: "aller / partir", en: "go / leave" },
  { id: "ja", root: "j-y", past3ms: "ja", presentStem: "ji", ar: "جا", fr: "venir", en: "come" },
  { id: "dar", root: "d-y-r", past3ms: "dar", presentStem: "dir", ar: "دار", fr: "faire", en: "do / make" },
  { id: "gal", root: "g-w-l", past3ms: "gal", presentStem: "gol", ar: "قال", fr: "dire", en: "say / tell" },
  { id: "chaf", root: "ch-w-f", past3ms: "chaf", presentStem: "chouf", ar: "شاف", fr: "voir / regarder", en: "see / look" },
  { id: "kla", root: "k-l", past3ms: "kla", presentStem: "akol", ar: "كلا", fr: "manger", en: "eat" },
  { id: "chreb", root: "ch-r-b", past3ms: "chreb", presentStem: "chreb", ar: "شرب", fr: "boire", en: "drink" },
  { id: "khdem", root: "kh-d-m", past3ms: "khdem", presentStem: "khdem", ar: "خدم", fr: "travailler", en: "work" },
  { id: "qra", root: "q-r-y", past3ms: "qra", presentStem: "qra", ar: "قرا", fr: "lire / étudier", en: "read / study" },
  { id: "kteb", root: "k-t-b", past3ms: "kteb", presentStem: "kteb", ar: "كتب", fr: "écrire", en: "write" },
  { id: "bgha", root: "b-gh-y", past3ms: "bgha", presentStem: "bghi", ar: "بغى", fr: "vouloir", en: "want" },
  { id: "3ref", root: "3-r-f", past3ms: "3ref", presentStem: "3ref", ar: "عرف", fr: "savoir / connaître", en: "know" },
  { id: "fhem", root: "f-h-m", past3ms: "fhem", presentStem: "fhem", ar: "فهم", fr: "comprendre", en: "understand" },
  { id: "chra", root: "ch-r-y", past3ms: "chra", presentStem: "chri", ar: "شرى", fr: "acheter", en: "buy" },
  { id: "ba3", root: "b-y-3", past3ms: "ba3", presentStem: "bi3", ar: "باع", fr: "vendre", en: "sell" },
  { id: "khda", root: "kh-d", past3ms: "khda", presentStem: "khoud", ar: "خدا", fr: "prendre", en: "take" },
  { id: "3ta", root: "3-t-y", past3ms: "3ta", presentStem: "3ti", ar: "عطى", fr: "donner", en: "give" },
  { id: "sift", root: "s-f-t", past3ms: "sift", presentStem: "sift", ar: "صيفط", fr: "envoyer", en: "send" },
  { id: "wsel", root: "w-s-l", past3ms: "wsel", presentStem: "wsel", ar: "وصل", fr: "arriver", en: "arrive" },
  { id: "rja3", root: "r-j-3", past3ms: "rja3", presentStem: "rja3", ar: "رجع", fr: "revenir / retourner", en: "return" },
  { id: "khrej", root: "kh-r-j", past3ms: "khrej", presentStem: "khrej", ar: "خرج", fr: "sortir", en: "exit / go out" },
  { id: "dkhel", root: "d-kh-l", past3ms: "dkhel", presentStem: "dkhel", ar: "دخل", fr: "entrer", en: "enter" },
  { id: "hell", root: "h-l-l", past3ms: "hell", presentStem: "hell", ar: "حل", fr: "ouvrir / résoudre", en: "open / solve" },
  { id: "sedd", root: "s-d-d", past3ms: "sedd", presentStem: "sedd", ar: "سد", fr: "fermer", en: "close" },
  { id: "tsenna", root: "s-n-y", past3ms: "tsenna", presentStem: "tsenna", ar: "تسنى", fr: "attendre", en: "wait" },
  { id: "hder", root: "h-d-r", past3ms: "hder", presentStem: "hder", ar: "هضر", fr: "parler", en: "speak / talk" },
  { id: "sme3", root: "s-m-3", past3ms: "sme3", presentStem: "sme3", ar: "سمع", fr: "entendre / écouter", en: "hear / listen" },
  { id: "lqa", root: "l-q-y", past3ms: "lqa", presentStem: "lqa", ar: "لقى", fr: "trouver", en: "find" },
  { id: "nsaa", root: "n-s-y", past3ms: "nsa", presentStem: "nsa", ar: "نسى", fr: "oublier", en: "forget" },
  { id: "khelles", root: "kh-l-s", past3ms: "khelles", presentStem: "khelles", ar: "خلص", fr: "payer", en: "pay" },
  { id: "bqa", root: "b-q-y", past3ms: "bqa", presentStem: "bqa", ar: "بقى", fr: "rester", en: "stay / remain" },
  { id: "saken", root: "s-k-n", past3ms: "sken", presentStem: "sken", ar: "سكن", fr: "habiter", en: "live / reside" },
  { id: "t3allem", root: "3-l-m", past3ms: "t3allem", presentStem: "t3allem", ar: "تعلم", fr: "apprendre", en: "learn" },
  { id: "3awen", root: "3-w-n", past3ms: "3awen", presentStem: "3awen", ar: "عاون", fr: "aider", en: "help" },
  { id: "beddel", root: "b-d-l", past3ms: "beddel", presentStem: "beddel", ar: "بدل", fr: "changer / échanger", en: "change / swap" },
  { id: "rakb", root: "r-k-b", past3ms: "rkeb", presentStem: "rkeb", ar: "ركب", fr: "monter / embarquer", en: "ride / board" },
  { id: "sog", root: "s-w-g", past3ms: "sag", presentStem: "sog", ar: "صاق", fr: "conduire", en: "drive" },
  { id: "n3es", root: "n-3-s", past3ms: "n3es", presentStem: "n3es", ar: "نعس", fr: "dormir", en: "sleep" },
  { id: "faq", root: "f-y-q", past3ms: "faq", presentStem: "fiq", ar: "فاق", fr: "se réveiller", en: "wake up" },
  { id: "dahek", root: "d-h-k", past3ms: "dhek", presentStem: "dhek", ar: "ضحك", fr: "rire", en: "laugh" },
  { id: "bda", root: "b-d-y", past3ms: "bda", presentStem: "bda", ar: "بدا", fr: "commencer", en: "start / begin" },
  { id: "kemmel", root: "k-m-l", past3ms: "kemmel", presentStem: "kemmel", ar: "كمل", fr: "finir / compléter", en: "finish / complete" },
  { id: "jerreb", root: "j-r-b", past3ms: "jerreb", presentStem: "jerreb", ar: "جرب", fr: "essayer / tester", en: "try / test" },
  { id: "khtaa", root: "kh-t-a", past3ms: "ghlet", presentStem: "ghlet", ar: "غلط", fr: "se tromper", en: "make a mistake" },
  { id: "hseb", root: "h-s-b", past3ms: "hseb", presentStem: "hseb", ar: "حسب", fr: "calculer / compter", en: "calculate / count" },
  { id: "khetar", root: "kh-y-r", past3ms: "khtar", presentStem: "khtar", ar: "اختار", fr: "choisir", en: "choose" },
  { id: "safer", root: "s-f-r", past3ms: "safer", presentStem: "safer", ar: "سافر", fr: "voyager", en: "travel" },
  { id: "qelleb", root: "q-l-b", past3ms: "qelleb", presentStem: "qelleb", ar: "قلب", fr: "chercher", en: "search" },
  { id: "tabe3", root: "t-b-3", past3ms: "tebbe3", presentStem: "tebbe3", ar: "تبع", fr: "suivre", en: "follow" },
  { id: "hfed", root: "h-f-d", past3ms: "hfed", presentStem: "hfed", ar: "حفظ", fr: "mémoriser / sauver", en: "memorize / save" },
];

export type GrammaticalPerson = "ana" | "nta" | "nti" | "howa" | "hiya" | "hna" | "ntoma" | "homa";
export type DarijaTense = "present" | "future" | "past";

const PRESENT_PREFIX: Readonly<Record<GrammaticalPerson, string>> = {
  ana: "kan",
  nta: "kat",
  nti: "kat",
  howa: "kay",
  hiya: "kat",
  hna: "kan",
  ntoma: "kat",
  homa: "kay",
};

const FUTURE_SUBJECT: Readonly<Record<GrammaticalPerson, string>> = {
  ana: "ghadi n",
  nta: "ghadi t",
  nti: "ghadi t",
  howa: "ghadi y",
  hiya: "ghadi t",
  hna: "ghadi n",
  ntoma: "ghadi t",
  homa: "ghadi y",
};

const PRESENT_SUFFIX: Readonly<Record<GrammaticalPerson, string>> = {
  ana: "",
  nta: "",
  nti: "i",
  howa: "",
  hiya: "",
  hna: "o",
  ntoma: "o",
  homa: "o",
};

const PAST_SUFFIX: Readonly<Record<GrammaticalPerson, string>> = {
  ana: "t",
  nta: "ti",
  nti: "ti",
  howa: "",
  hiya: "at",
  hna: "na",
  ntoma: "to",
  homa: "o",
};

/**
 * Conjugate a core Moroccan Darija verb across tense & grammatical person,
 * with optional `ma-...-ch` negation wrapper.
 */
export function conjugateDarijaVerb(
  verbId: string,
  person: GrammaticalPerson,
  tense: DarijaTense = "present",
  negated = false
): string | null {
  const verb = DARIJA_CORE_VERBS.find((v) => v.id === verbId || v.past3ms === verbId);
  if (!verb) return null;

  let form: string;
  if (tense === "present") {
    form = `${PRESENT_PREFIX[person]}${verb.presentStem}${PRESENT_SUFFIX[person]}`;
  } else if (tense === "future") {
    form = `${FUTURE_SUBJECT[person]}${verb.presentStem}${PRESENT_SUFFIX[person]}`;
  } else {
    form = `${verb.past3ms}${PAST_SUFFIX[person]}`;
  }

  return negated ? negateDarijaPhrase(form) : form;
}

/**
 * Apply Moroccan Darija circumfix negation (`ma ... ch`).
 */
export function negateDarijaPhrase(phrase: string): string {
  const p = phrase.trim();
  if (!p) return "";
  if (p.startsWith("ma ") && p.endsWith("ch")) return p;
  if (p.startsWith("ghadi ")) {
    return `ma ${p.replace("ghadi ", "ghadich ")}`;
  }
  return `ma ${p}ch`;
}

/**
 * Strip common Darija possessive / object suffixes for lightweight stemming.
 */
export function stripDarijaSuffix(token: string): string {
  const t = token.trim().toLowerCase();
  for (const suf of ["dyalkom", "dyalhom", "dyalna", "dyali", "dyalk", "kom", "hom", "i"]) {
    if (t.length > suf.length + 2 && t.endsWith(suf)) {
      return t.slice(0, -suf.length);
    }
  }
  return t;
}
