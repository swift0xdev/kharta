import { detectMoroccanLanguage, type MoroccanLanguageLabel } from "./lang-detect.js";
import { MOROCCAN_WEEKDAYS, MOROCCO_CITY_LEXICON } from "./lexicon.js";
import { normalizeArabic, normalizeLatin } from "./translit.js";

export type CodIntentLabel =
  | "confirm"
  | "cancel"
  | "reschedule"
  | "address_change"
  | "price_inquiry"
  | "delivery_status"
  | "complaint"
  | "return_refund"
  | "quantity_change"
  | "greeting"
  | "unknown";

export interface CodSlots {
  readonly amountMad: number | null;
  readonly quantity: number | null;
  readonly phone: string | null;
  readonly city: string | null;
  readonly timeHint: string | null;
  readonly dayHint: string | null;
  readonly timeWindow: "morning" | "afternoon" | "evening" | null;
}

export interface CodIntentResult {
  readonly intent: CodIntentLabel;
  readonly confidence: number;
  readonly language: MoroccanLanguageLabel;
  readonly scores: Readonly<Record<Exclude<CodIntentLabel, "unknown">, number>>;
  readonly matchedKeywords: readonly string[];
  readonly slots: CodSlots;
}

interface IntentRule {
  readonly intent: Exclude<CodIntentLabel, "unknown">;
  readonly weight: number;
  readonly patterns: readonly RegExp[];
}

const INTENT_RULES: readonly IntentRule[] = [
  {
    intent: "cancel",
    weight: 1.25,
    patterns: [
      /\b(annul\w*|cancel\w*|lghi\w*|mabghitch|ma\s*bghit\w*|nsit|batel|batal|la\s*merci|non\s*merci|blach|bla\s*ma\s*tsift|stop)\b/i,
      /(أنولي|انولي|الغي|إلغاء|الغاء|مابغيتش|ما\s*بغيتش|بلاش|بطلت|لا\s*شكرا|توقف)/,
    ],
  },
  {
    intent: "return_refund",
    weight: 1.2,
    patterns: [
      /\b(retour\w*|rembours\w*|refund|rjje3\w*|rje3\w*|nerja3|nraj3|echang\w*|échang\w*|bdel.*produit|majatch|ma\s*jat\w*)\b/i,
      /(روطوور|روطور|استرجاع|تعويض|رجع|نرجع|رد\s*لي|بدل\s*المنتج|ماجاتش)/,
    ],
  },
  {
    intent: "complaint",
    weight: 1.15,
    patterns: [
      /\b(khaser\w*|mkhsour|cass[eé]\w*|abim[eé]|defect\w*|ghalt\w*|erreur|faux|mochkil\w*|problem\w*|probl[eè]me|ar\s*naque|arnaque|scam|khayb\w*|na9s\w*|manque)\b/i,
      /(خاسر|مكسور|مكسر|غلط|خطأ|مشكل|مشاكل|ناقص|خايب|نصب|ماشي\s*هو)/,
    ],
  },
  {
    intent: "reschedule",
    weight: 1.1,
    patterns: [
      /\b(ghda|b3d\s*ghda|demain|apres[\s-]demain|après[\s-]demain|ajjel\w*|report\w*|semaine|simaana|machi\s*lyoum|daba\s*la|msafir|machi\s*f\s*dar|l3chiya|m3a\s*\d{1,2}h?)\b/i,
      /(غدا|بعد\s*غدا|أجل|اجل|ماشي\s*اليوم|سيمانة|مسافر|تأجيل|الأسبوع)/,
    ],
  },
  {
    intent: "address_change",
    weight: 1.15,
    patterns: [
      /\b(bdel.*l3onwan|bedel.*adresse|chang\w*.*adresse|modif\w*.*adresse|autre\s*adresse|nouvelle\s*adresse|machi\s*had\s*l3onwan|l3onwan\s*jdid|sift\s*l|tawssil\s*l)\b/i,
      /(بدل\s*العنوان|تغيير\s*العنوان|عنوان\s*جديد|عنوان\s*آخر|غير\s*العنوان|ماشي\s*هاد\s*العنوان)/,
    ],
  },
  {
    intent: "delivery_status",
    weight: 1.1,
    patterns: [
      /\b(fin\s*(?:wssl|wsl|lcolis|commande|livreur|rak)|mawsalnich|ma\s*wsal\w*|t3attel\w*|retard|ou\s*est|où\s*est|suivi|tracking|statut|imta\s*ywsel|wa9tach|quand\s*arriv|status)\b/i,
      /(فين\s*وصل|ماوصلنيش|ما\s*وصلنيش|تعطل|متى\s*يصل|إمتى|وقتاش|فين\s*الكولي|تتبع)/,
    ],
  },
  {
    intent: "price_inquiry",
    weight: 1.05,
    patterns: [
      /\b(bchhal|b\s*chhal|chhal|combien|prix|taman|tarif|cout|coût|how\s*much|livraison\s*bchhal|frais|total|ghali|rkhis|promo|soldes?)\b/i,
      /(بشحال|شحال|ثمن|سعر|كم|التوصيل\s*بشحال|غالي|رخيص|تخفيض|برومو)/,
    ],
  },
  {
    intent: "quantity_change",
    weight: 1.05,
    patterns: [
      /\b(zid\w*|nqos\w*|n9es\w*|bghit\s*(?:jouj|tlata|rb3a|khamsa|2|3|4|5)|doubl\w*|deux\s*pieces|plusieurs|quantit[eé]|qte)\b/i,
      /(زيد|نقص|بغيت\s*(?:جوج|تلاتة|ربعة|2|3|4)|كمية|قطعتين|حبات)/,
    ],
  },
  {
    intent: "confirm",
    weight: 1.5,
    patterns: [
      /\b(konfirm\w*|confirm\w*|valide\w*|validé|bghit\s*nchri|bghitha|sift\s*liya|siftli|3afak\s*sift)\b/i,
      /(كونفيرمي|تأكيد|صيفطلي|صيفط\s*ليا|بغيتها|موافق|(?:^|\s)أكد(?:\s|$)|(?:^|\s)اكد(?:\s|$))/,
    ],
  },
  {
    intent: "confirm",
    weight: 0.9,
    patterns: [
      /\b(wakha|safi|iyeh|oui|ok+|okay|d'?accord|mzyan|ah\s*wakha|mr7ba)\b/i,
      /(واخا|صافي|إيه|ايه|آه|مزيان|نعم)/,
    ],
  },
  {
    intent: "greeting",
    weight: 0.65,
    patterns: [
      /^\s*(salam\w*|slm|salut|bonjour|bonsoir|hello|hi|hey|sbah\s*lkhir|msa\s*lkhir|labas|bikhir)[\s!.,?]*$/i,
      /^\s*(سلام|السلام\s*عليكم|مرحبا|صباح\s*الخير|مساء\s*الخير|لاباس)[\s!.,؟]*$/,
    ],
  },
];

const MAD_AMOUNT_RE = /\b(\d{1,5}(?:[.,]\d{1,2})?)\s*(?:dh|dhs|mad|derhem|dirhams?|درهم|دراهم)\b/i;
const QTY_RE = /\b(\d{1,2})\s*(?:pcs?|pieces?|pièces?|unites?|unités?|hbat|حبات|قطع|قطعة)\b/i;
const PHONE_SLOT_RE = /(?:\+212|00212|0)[\s.-]*([567])(?:[\s.-]*\d){8}\b/;

/** Classify a Moroccan e-commerce / Cash-on-Delivery customer message and extract slots. */
export function classifyCodIntent(input: string): CodIntentResult {
  const text = input.trim();
  const lang = detectMoroccanLanguage(text);
  const scores: Record<Exclude<CodIntentLabel, "unknown">, number> = {
    confirm: 0,
    cancel: 0,
    reschedule: 0,
    address_change: 0,
    price_inquiry: 0,
    delivery_status: 0,
    complaint: 0,
    return_refund: 0,
    quantity_change: 0,
    greeting: 0,
  };
  const matchedKeywords: string[] = [];

  if (!text) {
    return {
      intent: "unknown",
      confidence: 0,
      language: lang.primary,
      scores,
      matchedKeywords,
      slots: {
        amountMad: null,
        quantity: null,
        phone: null,
        city: null,
        timeHint: null,
        dayHint: null,
        timeWindow: null,
      },
    };
  }

  const normLat = normalizeLatin(text);
  const normAr = normalizeArabic(text);

  for (const rule of INTENT_RULES) {
    for (const pat of rule.patterns) {
      const m = pat.exec(normLat) ?? pat.exec(text) ?? pat.exec(normAr);
      if (m) {
        scores[rule.intent] += rule.weight;
        matchedKeywords.push(m[0].trim());
      }
    }
  }

  // Extract slots
  const amtM = MAD_AMOUNT_RE.exec(text);
  const amountMad = amtM?.[1] ? Number(amtM[1].replace(",", ".")) : null;

  let quantity: number | null = null;
  const qtyM = QTY_RE.exec(text);
  if (qtyM?.[1]) quantity = Number(qtyM[1]);
  else if (/\b(jouj|deux|جوج)\b/i.test(text)) quantity = 2;
  else if (/\b(tlata|trois|تلاتة)\b/i.test(text)) quantity = 3;
  else if (/\b(rb3a|quatre|ربعة)\b/i.test(text)) quantity = 4;

  const phM = PHONE_SLOT_RE.exec(text);
  const phone = phM ? phM[0].replace(/\D/g, "").replace(/^(?:00)?212/, "0") : null;

  let city: string | null = null;
  for (const c of MOROCCO_CITY_LEXICON) {
    if (
      c.aliases.some((a) => {
        if (/^\d{5}$/.test(a)) return false;
        if (/[\u0600-\u06FF]/.test(a)) return normAr.includes(normalizeArabic(a));
        const esc = normalizeLatin(a).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp(`(?:^|[^a-z0-9])${esc}(?:$|[^a-z0-9])`).test(normLat);
      })
    ) {
      city = c.canonical;
      break;
    }
  }

  let timeHint: string | null = null;
  if (/\b(b3d\s*ghda|apres[\s-]demain|après[\s-]demain)\b|بعد\s*غدا/i.test(text)) timeHint = "day_after_tomorrow";
  else if (/\b(ghda|demain|tomorrow)\b|غدا/i.test(text)) timeHint = "tomorrow";
  else if (/\b(lyoum|aujourd'?hui|today)\b|اليوم/i.test(text)) timeHint = "today";
  else if (/\b(daba|maintenant|now)\b|دابا/i.test(text)) timeHint = "now";
  else if (/\b(simaana|semaine|week)\b|سيمانة/i.test(text)) timeHint = "next_week";

  let dayHint: string | null = null;
  for (const wd of MOROCCAN_WEEKDAYS) {
    if (wd.tokens.some((tok) => normLat.includes(tok) || text.includes(tok))) {
      dayHint = wd.day;
      break;
    }
  }

  let timeWindow: CodSlots["timeWindow"] = null;
  if (/\b(sbah|matin|morning)\b|صباح/i.test(text)) timeWindow = "morning";
  else if (/\b(l3chiya|apres[\s-]midi|après[\s-]midi|afternoon)\b|العشية/i.test(text)) timeWindow = "afternoon";
  else if (/\b(llil|soir|evening|night)\b|الليل|مساء/i.test(text)) timeWindow = "evening";

  const ranked = (Object.entries(scores) as Array<[Exclude<CodIntentLabel, "unknown">, number]>).sort(
    (a, b) => b[1] - a[1]
  );
  const top = ranked[0]!;
  if (top[1] === 0) {
    return {
      intent: "unknown",
      confidence: 0,
      language: lang.primary,
      scores,
      matchedKeywords,
      slots: { amountMad, quantity, phone, city, timeHint, dayHint, timeWindow },
    };
  }
  const sum = ranked.reduce((acc, [, v]) => acc + v, 0);
  return {
    intent: top[0],
    confidence: Number(Math.min(0.99, top[1] / Math.max(sum, 1)).toFixed(3)),
    language: lang.primary,
    scores,
    matchedKeywords: [...new Set(matchedKeywords)],
    slots: { amountMad, quantity, phone, city, timeHint, dayHint, timeWindow },
  };
}
