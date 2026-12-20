# Moroccan Darija, Arabizi & Tifinagh NLP Guide (`@kharta/nlp-darija`)

`@kharta/nlp-darija` runs 100% offline in both Node.js and the browser with zero external API keys or ML weights.

## Core Capabilities

1. **Multi-script transliteration (`src/translit.ts`)**
   - `arabiziToArabic("salam khoya wakha konfirmi l3onwan")` → Arabic script using glossary + digraphs (`ch`, `kh`, `gh`, `ou`, `tch`) + Arabizi numerals (`2,3,4,5,6,7,8,9`).
   - `arabicToArabizi("السلام عليكم، شحال الثمن؟")` → readable Moroccan Arabizi.
   - `tifinaghToLatin("ⴰⵏⴼⴰ ⵎⵕⵕⴰⴽⵛ")` → Neo-Tifinagh Unicode (`U+2D30..U+2D7F`) to Latin.
   - `phoneticSkeleton()` and `arabiziMatch()` collapse French, Arabizi, Arabic, and Tifinagh spellings of the same place name into one comparable key.

2. **Language & Code-Switching Detection (`src/lang-detect.ts`)**
   - Classifies `darija-latin`, `darija-arabic`, `french`, `arabic-msa`, `tifinagh`, `english`, and `code-switched`.
   - Returns character-script counts including embedded Arabizi digits (`[a-z][2356789]`).

3. **Structured Moroccan Address Parser (`src/address.ts`)**
   - Extracts `apartment`, `floor`, `building`, `residence`/`lot`, `streetType`, `street`, `neighbourhood`, `landmark` (`7da`, `goudam`, `devant`, `حدا`), `city`, `cityAr`, verified HCP 2024 `communeCode`, `regionCode`, `postcode`, and normalized `+212`/`06`/`07`/`05` phone.
   - Flags `postcode_city_prefix_mismatch`, `city_inferred_from_postcode`, and `missing_city`.

4. **Cash-on-Delivery (COD) Intent & Slot Extraction (`src/intent.ts`)**
   - Classifies: `confirm`, `cancel`, `reschedule`, `address_change`, `price_inquiry`, `delivery_status`, `complaint`, `return_refund`, `quantity_change`, `greeting`.
   - Extracts slots: `amountMad`, `quantity`, `phone`, `city`, `timeHint`, `dayHint`, `timeWindow`.

## CLI Usage

```bash
kharta address "cha9a 12 imm 45 bd Mohammed V hay Maarif casa 0661234567"
kharta translit "salam khoya bchhal livraison" --to ar
kharta intent "smahli annuli commande mabghitch daba"
kharta detect-lang "bonjour khoya ghda livraison f casa"
```
