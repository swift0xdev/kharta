# `@kharta/darija-corpus` — Moroccan Linguistics, IRCAM Tifinagh & E-Commerce Intelligence

Zero-dependency linguistic toolkit spanning everyday Moroccan Darija, commerce/COD terminology, regional dialects (`shamal`, `oriental`, `souss`, `sahara`, `central`), verbs + conjugator, proverbs, Neo-Tifinagh ↔ Latin ↔ Arabic mapping, toponym etymology, and messy address deduplication.

## Modules
- **`lexicon.ts`, `lexicon-daily.ts`, `lexicon-commerce.ts`, `lexicon-regional.ts`:** Unified via `FULL_DARIJA_LEXICON` and `searchFullDarijaLexicon()`.
- **`lexicon-verbs.ts`:** `DARIJA_CORE_VERBS`, `conjugateDarijaVerb()` (`present`/`future`/`past` across 8 persons + optional `ma...ch` negation), `stripDarijaSuffix()`.
- **`proverbs.ts`:** `MOROCCAN_PROVERBS` + `searchMoroccanProverbs()`.
- **`tifinagh.ts` & `etymology-extended.ts`:** Complete IRCAM Neo-Tifinagh ↔ Latin ↔ Arabic converters + `70+` Amazigh/Arabic/Iberian toponym roots.
- **`dedupe.ts`:** Canonical address normalization (`Maarif / المعاريف / M3arif`, `HH / Hay Hassani`) & clustering via token Jaccard + phonetic skeletons.
- **`dialog.ts`:** COD risk/urgency/sentiment scoring (`scoreCodOrderMessage`) & multi-turn slot carry-over.

## CLI & REST
```bash
kharta darija livraison
kharta etymology Marrakech
kharta dedupe-addresses "Maarif Casa|المعاريف الدار البيضاء|Agdal Rabat"
kharta proverb patience
```
