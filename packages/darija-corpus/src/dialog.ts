import { parseMoroccanMoneyPhrase } from "./lexicon.js";

export interface CodDialogState {
  readonly city: string | null;
  readonly phone: string | null;
  readonly addressHint: string | null;
  readonly quantity: number | null;
  readonly priceMad: number | null;
  readonly timeWindow: "morning" | "afternoon" | "evening" | null;
  readonly confirmed: boolean;
  readonly cancelled: boolean;
  readonly turnCount: number;
  readonly missingFields: readonly string[];
}

const CITIES: ReadonlyArray<readonly [RegExp, string]> = [
  [/\b(?:casa|casablanca|dar\s*lbida)\b|الدار\s*البيضاء/i, "Casablanca"],
  [/\b(?:rabat|rbt)\b|الرباط/i, "Rabat"],
  [/\b(?:marrakech|kesh|kech)\b|مراكش/i, "Marrakech"],
  [/\b(?:tanger|tanja|tng)\b|طنجة/i, "Tanger"],
  [/\b(?:fes|fez)\b|فاس/i, "Fès"],
  [/\bagadir\b|أكادير|اكادير/i, "Agadir"],
  [/\boujda|ojda\b|وجدة/i, "Oujda"],
  [/\b(?:laayoune|l3ayoun)\b|العيون/i, "Laâyoune"],
  [/\b(?:dakhla|da5la)\b|الداخلة/i, "Dakhla"],
];

/** Merge sequential WhatsApp/COD customer messages into one running slot state. */
export function mergeCodConversationTurns(messages: readonly string[]): CodDialogState {
  let city: string | null = null;
  let phone: string | null = null;
  let addressHint: string | null = null;
  let quantity: number | null = null;
  let priceMad: number | null = null;
  let timeWindow: CodDialogState["timeWindow"] = null;
  let confirmed = false;
  let cancelled = false;

  for (const msg of messages) {
    const cleanPhone = msg.replace(/[\s.-]/g, "");
    const pm = /((?:\+212|0)[567]\d{8})/.exec(cleanPhone);
    if (pm?.[1]) phone = pm[1].replace(/^\+212/, "0");

    for (const [re, name] of CITIES) {
      if (re.test(msg)) {
        city = name;
        break;
      }
    }
    if (/(?:imm|bd|rue|hay|cha9a|apt|عمارة|شارع|حي|شقة)/i.test(msg)) {
      addressHint = msg.trim();
    }

    const qtyM = /(\d{1,2})\s*(?:hbat?|pieces?|units?|حبات?|حبة|قطعة)\b/i.exec(msg);
    if (qtyM?.[1]) quantity = Number(qtyM[1]);

    const money = parseMoroccanMoneyPhrase(msg);
    if (money) priceMad = money.amountMad;

    if (/\b(?:sbah|matin|morning)\b|صباح/i.test(msg)) timeWindow = "morning";
    else if (/\b(?:l3chiya|3chiya|apres.?midi|afternoon)\b|العشية/i.test(msg)) timeWindow = "afternoon";
    else if (/\b(?:lil|soir|evening)\b|ليل|مساء/i.test(msg)) timeWindow = "evening";

    if (/\b(?:annul|mabghitch|cancel|blach)\b|إلغاء|مابغيتش/i.test(msg)) {
      cancelled = true;
      confirmed = false;
    } else if (/\b(?:konfirmi|confirm|wakha|ok|akid)\b|واخا|أكد|مأكد/i.test(msg)) {
      confirmed = true;
      cancelled = false;
    }
  }

  const missing: string[] = [];
  if (!city) missing.push("city");
  if (!phone) missing.push("phone");
  if (!addressHint) missing.push("address");
  if (!confirmed && !cancelled) missing.push("confirmation");

  return {
    city,
    phone,
    addressHint,
    quantity,
    priceMad,
    timeWindow,
    confirmed,
    cancelled,
    turnCount: messages.length,
    missingFields: missing,
  };
}
