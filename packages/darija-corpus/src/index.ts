export * from "./lexicon.js";
export * from "./lexicon-daily.js";
export * from "./lexicon-commerce.js";
export * from "./lexicon-regional.js";
export * from "./lexicon-extended.js";
export * from "./lexicon-nature-home.js";
export * from "./lexicon-verbs.js";
export * from "./proverbs.js";
export * from "./phrasebook.js";
export * from "./etymology-extended.js";
export * from "./script-tools.js";
export * from "./tifinagh.js";
export * from "./dedupe.js";
export * from "./dialog.js";

import { DARIJA_CORPUS_LEXICON, type DarijaLexeme, type DialectRegion, type LexiconCategory } from "./lexicon.js";
import { DARIJA_DAILY_LEXICON } from "./lexicon-daily.js";
import { DARIJA_COMMERCE_LEXICON } from "./lexicon-commerce.js";
import { DARIJA_REGIONAL_LEXICON } from "./lexicon-regional.js";
import { DARIJA_EXTENDED_DOMAIN_LEXICON } from "./lexicon-extended.js";
import { DARIJA_NATURE_HOME_LEXICON } from "./lexicon-nature-home.js";

export const FULL_DARIJA_LEXICON: readonly DarijaLexeme[] = [
  ...DARIJA_CORPUS_LEXICON,
  ...DARIJA_DAILY_LEXICON,
  ...DARIJA_COMMERCE_LEXICON,
  ...DARIJA_REGIONAL_LEXICON,
  ...DARIJA_EXTENDED_DOMAIN_LEXICON,
  ...DARIJA_NATURE_HOME_LEXICON,
];

export function searchFullDarijaLexicon(
  query: string,
  options: { readonly category?: LexiconCategory; readonly region?: DialectRegion; readonly limit?: number } = {}
): readonly DarijaLexeme[] {
  const q = query.trim().toLowerCase();
  const limit = Math.max(1, Math.min(200, options.limit ?? 50));
  const out: DarijaLexeme[] = [];
  for (const item of FULL_DARIJA_LEXICON) {
    if (options.category && item.category !== options.category) continue;
    if (options.region && item.region !== options.region) continue;
    if (
      !q ||
      item.arabizi.toLowerCase().includes(q) ||
      item.ar.includes(q) ||
      item.fr.toLowerCase().includes(q) ||
      item.en.toLowerCase().includes(q) ||
      (item.variants?.some((v) => v.toLowerCase().includes(q)) ?? false)
    ) {
      out.push(item);
      if (out.length >= limit) break;
    }
  }
  return out;
}
