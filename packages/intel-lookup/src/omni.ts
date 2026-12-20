import { decodeMoroccanPlate } from "@kharta/ma-directory";
import { redactPII } from "@kharta/ma-standards";
import { classifyCodIntent, detectMoroccanLanguage } from "@kharta/nlp-darija";
import { classifyInput, normalizeDigits } from "./classifier.js";
import {
  buildAirportByCode,
  buildCinCard,
  buildCoordsCard,
  buildDirectoryCards,
  buildEmailCard,
  buildFiscalCard,
  buildForeignPhoneCard,
  buildIbanCard,
  buildIceCard,
  buildPhoneCard,
  buildPlateCard,
  buildPostcodeCard,
  buildRibCard,
  buildShortCodeCard,
} from "./decoders.js";
import type { IntelCard, OmniLookupResult, TextIntelScanResult } from "./types.js";

const PLATE_INLINE_RE = /(?<![A-Za-z0-9])(\d{1,6}\s*[|/\\-]\s*[أابدهوحطيABDHTWY]\s*[|/\\-]\s*\d{1,2})(?![A-Za-z0-9])/gi;
const SPECIAL_PLATE_INLINE_RE = /\b(WW|W18|CMD|CD|CC|OI|PAT|FAR)[\s-]*(\d{1,6}(?:[\s-]\d{1,4})?)\b/gi;
const POSTCODE_INLINE_RE = /\b([1-9]\d{4})\b/g;

/**
 * Scan arbitrary free-form text (WhatsApp messages, COD orders, invoices, emails)
 * and extract structured intelligence cards plus CNDP-safe redacted text and Darija intent.
 */
export function scanTextIntelligence(rawText: string): TextIntelScanResult {
  const normalized = normalizeDigits(rawText);
  const redaction = redactPII(normalized);
  const lang = detectMoroccanLanguage(rawText);
  const cod = classifyCodIntent(rawText);
  const cards: IntelCard[] = [];
  const counts: Record<string, number> = {};
  const seen = new Set<string>();

  const pushUnique = (dedupeKey: string, card: IntelCard) => {
    if (seen.has(dedupeKey)) return;
    seen.add(dedupeKey);
    cards.push(card);
    counts[card.kind] = (counts[card.kind] ?? 0) + 1;
  };

  redaction.matches.forEach((m, idx) => {
    const key = `${m.kind}:${m.value.replace(/\s+/g, "").toUpperCase()}`;
    if (m.kind === "PHONE_MA") pushUnique(key, buildPhoneCard(m.value, `scan-${idx}`));
    else if (m.kind === "IBAN_MA") pushUnique(key, buildIbanCard(m.value, `scan-${idx}`));
    else if (m.kind === "RIB") pushUnique(key, buildRibCard(m.value, `scan-${idx}`));
    else if (m.kind === "ICE") pushUnique(key, buildIceCard(m.value, `scan-${idx}`));
    else if (m.kind === "CIN") pushUnique(key, buildCinCard(m.value, `scan-${idx}`));
    else if (m.kind === "EMAIL") pushUnique(key, buildEmailCard(m.value, `scan-${idx}`));
  });

  let plateIdx = 0;
  for (const m of normalized.matchAll(PLATE_INLINE_RE)) {
    const candidate = m[1];
    if (candidate && decodeMoroccanPlate(candidate).valid) {
      pushUnique(`PLATE:${candidate.replace(/\s+/g, "")}`, buildPlateCard(candidate, `scan-${plateIdx++}`));
    }
  }
  for (const m of normalized.matchAll(SPECIAL_PLATE_INLINE_RE)) {
    const candidate = m[0];
    if (decodeMoroccanPlate(candidate).valid) {
      pushUnique(`PLATE:${candidate.replace(/\s+/g, "").toUpperCase()}`, buildPlateCard(candidate, `sp-${plateIdx++}`));
    }
  }

  // Extract standalone 5-digit postcodes when adjacent to postal/order/city hints
  const postcodeCtx =
    /\b(cp|code\s*postal|postal|bp|boite\s*postale|adresse|address|avenue|av|rue|bd|boulevard|hay|quartier|commande|livraison|colis|ville|city|casablanca|casa|rabat|sale|temara|kenitra|marrakech|kesh|fes|meknes|tanger|tangier|tetouan|agadir|oujda|nador|hoceima|safi|jadida|settat|mohammedia|beni\s*mellal|khouribga|errachidia|ouarzazate|guelmim|laayoune|dakhla|essaouira|taza|taroudant|tiznit|berkane)\b/i.test(
      normalized
    ) ||
    /(الرمز\s*البريدي|الدار\s*البيضاء|الرباط|مراكش|فاس|مكناس|طنجة|تطوان|أكادير|اكادير|وجدة|العيون|الداخلة|عنوان|توصيل|طلب)/.test(
      normalized
    );
  if (postcodeCtx) {
    let pcIdx = 0;
    for (const m of normalized.matchAll(POSTCODE_INLINE_RE)) {
      const pc = m[1];
      if (!pc) continue;
      // Avoid grabbing 5-digit tail chunks of phones/RIBs/ICEs
      const start = m.index ?? 0;
      const before = normalized[start - 1] ?? " ";
      const after = normalized[start + pc.length] ?? " ";
      if (/\d/.test(before) || /\d/.test(after)) continue;
      pushUnique(`PC:${pc}`, buildPostcodeCard(pc, `scan-${pcIdx++}`));
    }
  }

  // Surface detected city from Darija/FR/AR address parser if present
  if (cod.slots.city) {
    const dirCards = buildDirectoryCards(cod.slots.city, 1).filter((c) => c.id.startsWith("city-"));
    for (const c of dirCards) pushUnique(`CITY:${cod.slots.city.toLowerCase()}`, c);
  }

  return {
    originalLength: rawText.length,
    privacySafeText: redaction.redacted,
    maskedCount: redaction.matches.length,
    language: lang.primary,
    isCodeSwitched: lang.isCodeSwitched,
    codIntent: cod.intent === "unknown" ? null : cod.intent,
    cards,
    counts,
  };
}

/**
 * Single unified entry point: auto-classifies any input string and returns rich structured cards.
 */
export function omniLookup(rawQuery: string): OmniLookupResult {
  const started = typeof performance !== "undefined" ? performance.now() : Date.now();
  const query = rawQuery.trim();
  const cls = classifyInput(query);
  let cards: IntelCard[] = [];
  let privacyMaskedText: string | undefined;
  let maskedCount = 0;

  switch (cls.kind) {
    case "phone":
      cards = [buildPhoneCard(query)];
      break;
    case "foreign_phone":
      cards = [buildForeignPhoneCard(query)];
      break;
    case "short_code":
      cards = [buildShortCodeCard(query)];
      break;
    case "iban":
      cards = [buildIbanCard(query)];
      break;
    case "rib":
      cards = [buildRibCard(query)];
      break;
    case "ice":
      cards = [buildIceCard(query)];
      break;
    case "cin": {
      const card = buildCinCard(query);
      cards = [card];
      const maskedField = card.fields.find((f) => f.label.includes("Masked"));
      if (maskedField) {
        privacyMaskedText = maskedField.value;
        maskedCount = 1;
      }
      break;
    }
    case "plate":
      cards = [buildPlateCard(query)];
      break;
    case "postcode":
      cards = [buildPostcodeCard(query)];
      break;
    case "coords":
      cards = [buildCoordsCard(query)];
      break;
    case "email":
      cards = [buildEmailCard(query)];
      break;
    case "airport_iata":
      cards = [buildAirportByCode(query)];
      break;
    case "fiscal":
      cards = [buildFiscalCard(query)];
      break;
    case "mixed_text": {
      const scan = scanTextIntelligence(query);
      cards = [...scan.cards];
      privacyMaskedText = scan.privacySafeText;
      maskedCount = scan.maskedCount;
      if (cards.length === 0) {
        cards = buildDirectoryCards(query, 3);
      }
      break;
    }
    case "directory_query":
      cards = buildDirectoryCards(query, 4);
      break;
    default:
      cards = [
        {
          id: "unknown-0",
          kind: "unknown",
          title: "Enter any Moroccan identifier or query",
          subtitle: "Phone (+212 / 06 / 07 / 05), RIB, IBAN, ICE, CNIE, Plate, Postcode, Coords, Airport, Bank, University",
          badge: "READY",
          status: "info",
          fields: [
            { label: "Examples", value: "0661234567 · 0700123456 · 12345-أ-26 · CMN · Attijari · UM5 · 40000" },
          ],
          notes: ["Everything runs 100% offline in your browser/runtime — zero external API calls."],
          links: [],
        },
      ];
      break;
  }

  const ended = typeof performance !== "undefined" ? performance.now() : Date.now();
  return {
    query,
    detectedKind: cls.kind,
    confidence: cls.confidence,
    cards,
    ...(privacyMaskedText !== undefined ? { privacyMaskedText } : {}),
    maskedCount,
    elapsedMs: Number(Math.max(0, ended - started).toFixed(2)),
  };
}

/** Batch-lookup multiple lines/values (e.g. from CSV column or paste list). */
export function batchOmniLookup(items: readonly string[]): OmniLookupResult[] {
  const out: OmniLookupResult[] = [];
  for (const item of items) {
    const t = item.trim();
    if (!t) continue;
    out.push(omniLookup(t));
  }
  return out;
}
