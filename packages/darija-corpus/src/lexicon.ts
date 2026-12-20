export type LexiconCategory =
  | "greeting"
  | "commerce"
  | "delivery"
  | "banking"
  | "time"
  | "direction"
  | "number"
  | "tech"
  | "admin"
  | "expression";

export type DialectRegion = "national" | "central" | "shamal" | "oriental" | "souss" | "sahara";

export interface DarijaLexeme {
  readonly arabizi: string;
  readonly ar: string;
  readonly fr: string;
  readonly en: string;
  readonly category: LexiconCategory;
  readonly region: DialectRegion;
  readonly variants?: readonly string[];
}

/**
 * Curated Moroccan Darija trilingual lexicon with regional dialect tags.
 */
export const DARIJA_CORPUS_LEXICON: readonly DarijaLexeme[] = [
  // Greetings & Courtesies
  { arabizi: "salam", ar: "سلام", fr: "bonjour", en: "hello", category: "greeting", region: "national", variants: ["slm", "salamo 3alikom"] },
  { arabizi: "labas", ar: "لاباس", fr: "ça va", en: "how are you / fine", category: "greeting", region: "national", variants: ["lbas", "la bas"] },
  { arabizi: "bikhir", ar: "بخير", fr: "bien", en: "well / good", category: "greeting", region: "national", variants: ["bikhair", "bkhir"] },
  { arabizi: "afak", ar: "عافاك", fr: "s'il te plaît", en: "please", category: "greeting", region: "national", variants: ["3afak", "3fak"] },
  { arabizi: "shokran", ar: "شكرا", fr: "merci", en: "thank you", category: "greeting", region: "national", variants: ["chokran", "merci", "lah yhfdk"] },
  { arabizi: "bslama", ar: "بسلامة", fr: "au revoir", en: "goodbye", category: "greeting", region: "national", variants: ["beslama", "b slama"] },
  { arabizi: "khoya", ar: "خويا", fr: "mon frère", en: "brother (friendly)", category: "greeting", region: "national", variants: ["khouya", "akhoya"] },
  { arabizi: "khti", ar: "ختي", fr: "ma sœur", en: "sister (friendly)", category: "greeting", region: "national", variants: ["okhti", "kheti"] },
  { arabizi: "smahli", ar: "سمح ليا", fr: "excuse-moi", en: "sorry / excuse me", category: "greeting", region: "national", variants: ["smhli", "smah liya"] },
  { arabizi: "marhba", ar: "مرحبا", fr: "bienvenue", en: "welcome", category: "greeting", region: "national", variants: ["mrhba", "marhba bik"] },
  { arabizi: "inshallah", ar: "إن شاء الله", fr: "si Dieu le veut", en: "hopefully", category: "expression", region: "national", variants: ["inchallah", "nchalah"] },
  { arabizi: "wakha", ar: "واخا", fr: "d'accord", en: "okay / agreed", category: "expression", region: "national", variants: ["wkha", "waka"] },
  { arabizi: "safi", ar: "صافي", fr: "c'est bon / terminé", en: "done / alright / enough", category: "expression", region: "national", variants: ["sf"] },
  { arabizi: "mezian", ar: "مزيان", fr: "bien / bon", en: "good / nice", category: "expression", region: "national", variants: ["mzyan", "mzn", "zwin"] },
  { arabizi: "bezzaf", ar: "بزاف", fr: "beaucoup", en: "a lot / very", category: "expression", region: "national", variants: ["bzf", "bzaf"] },
  { arabizi: "chwiya", ar: "شوية", fr: "un peu", en: "a little", category: "expression", region: "national", variants: ["chwya", "shwiya"] },
  { arabizi: "machi mochkil", ar: "ماشي مشكل", fr: "pas de problème", en: "no problem", category: "expression", region: "national", variants: ["hania", "hanya", "danya hanya"] },
  { arabizi: "walou", ar: "والو", fr: "rien", en: "nothing", category: "expression", region: "national", variants: ["walo"] },
  { arabizi: "deghya", ar: "دغيا", fr: "vite / rapidement", en: "quickly", category: "expression", region: "national", variants: ["dghya", "fisa3"] },
  { arabizi: "sraha", ar: "صراحة", fr: "franchement", en: "honestly", category: "expression", region: "national", variants: ["saraha", "bsaraha"] },
  { arabizi: "wach", ar: "واش", fr: "est-ce que", en: "question marker (is/do)", category: "expression", region: "national", variants: ["wch"] },
  { arabizi: "fayn", ar: "فين", fr: "où", en: "where", category: "direction", region: "national", variants: ["fin", "fyn"] },
  { arabizi: "chkon", ar: "شكون", fr: "qui", en: "who", category: "expression", region: "national", variants: ["shkoun"] },
  { arabizi: "chno", ar: "شنو", fr: "quoi", en: "what", category: "expression", region: "national", variants: ["chnou", "achno", "shno"] },
  { arabizi: "3lach", ar: "علاش", fr: "pourquoi", en: "why", category: "expression", region: "national", variants: ["alach", "3lash"] },
  { arabizi: "kifach", ar: "كيفاش", fr: "comment", en: "how", category: "expression", region: "national", variants: ["kifash", "kfh"] },

  // Regional dialect markers
  { arabizi: "ntina", ar: "نتينا", fr: "toi (Shamal)", en: "you (northern dialect)", category: "expression", region: "shamal", variants: ["ntin"] },
  { arabizi: "khay", ar: "خاي", fr: "mon frère (Shamal)", en: "brother (Tanger/Tétouan)", category: "greeting", region: "shamal", variants: ["a khay"] },
  { arabizi: "daba", ar: "دابا", fr: "maintenant", en: "now", category: "time", region: "national", variants: ["drwk", "derwek"] },
  { arabizi: "derwek", ar: "دروك", fr: "maintenant (Oriental)", en: "now (Oujda/Oriental)", category: "time", region: "oriental", variants: ["drok", "drwk"] },
  { arabizi: "qeddach", ar: "قداش", fr: "combien (Oriental)", en: "how much (Oriental)", category: "commerce", region: "oriental", variants: ["9edach"] },
  { arabizi: "yakma", ar: "ياكما", fr: "j'espère que non / est-ce que", en: "I hope not / really?", category: "expression", region: "central" },
  { arabizi: "izak", ar: "إيزاك", fr: "bon / bien (Souss)", en: "good (Souss influence)", category: "expression", region: "souss" },
  { arabizi: "chhal", ar: "شحال", fr: "combien", en: "how much / how many", category: "commerce", region: "national", variants: ["bchhal", "bch7al"] },
  { arabizi: "bazz", ar: "باز", fr: "bravo / incroyable", en: "respect / unbelievable", category: "expression", region: "national" },
  { arabizi: "a sidi", ar: "أ سيدي", fr: "monsieur (Sahara/National)", en: "sir", category: "greeting", region: "sahara" },
  { arabizi: "lkhir", ar: "الخير", fr: "le bien / abondance", en: "goodness / blessing", category: "expression", region: "sahara" },

  // Commerce & E-Commerce COD
  { arabizi: "taman", ar: "الثمن", fr: "prix", en: "price", category: "commerce", region: "national", variants: ["tmn", "prix"] },
  { arabizi: "bghit", ar: "بغيت", fr: "je veux", en: "I want", category: "commerce", region: "national", variants: ["bght", "nbghi"] },
  { arabizi: "mabghitch", ar: "مابغيتش", fr: "je ne veux pas", en: "I don't want", category: "commerce", region: "national", variants: ["ma bghitch"] },
  { arabizi: "commande", ar: "طلبية", fr: "commande", en: "order", category: "commerce", region: "national", variants: ["cmd", "lcommande", "talabia"] },
  { arabizi: "konfirmi", ar: "كونفيرمي", fr: "confirmer", en: "confirm", category: "commerce", region: "national", variants: ["confirmer", "akid", "akd"] },
  { arabizi: "annuli", ar: "إلغاء", fr: "annuler", en: "cancel", category: "commerce", region: "national", variants: ["annuler", "lghi"] },
  { arabizi: "hba", ar: "حبة", fr: "pièce / unité", en: "piece / unit", category: "commerce", region: "national", variants: ["hbat", "pièce", "wa7da"] },
  { arabizi: "ghali", ar: "غالي", fr: "cher", en: "expensive", category: "commerce", region: "national", variants: ["ghalya"] },
  { arabizi: "rkhis", ar: "رخيص", fr: "pas cher", en: "cheap / affordable", category: "commerce", region: "national", variants: ["rkhisa", "taman zwin"] },
  { arabizi: "naqes", ar: "نقص", fr: "baisse / remise", en: "discount / lower", category: "commerce", region: "national", variants: ["n9s", "remise", "promo"] },
  { arabizi: "khalas", ar: "خلاص", fr: "paiement", en: "payment", category: "commerce", region: "national", variants: ["khlas", "df3", "nkhales"] },
  { arabizi: "flouss", ar: "فلوس", fr: "argent", en: "money", category: "commerce", region: "national", variants: ["flous", "sarf", "derham"] },
  { arabizi: "derham", ar: "درهم", fr: "dirham (MAD)", en: "Moroccan dirham", category: "commerce", region: "national", variants: ["dh", "dhs", "mad", "drahim"] },
  { arabizi: "ryal", ar: "ريال", fr: "rial (1 DH = 20 ryal)", en: "Moroccan rial (0.05 MAD)", category: "commerce", region: "national", variants: ["rial"] },
  { arabizi: "garanti", ar: "ضمان", fr: "garantie", en: "warranty", category: "commerce", region: "national", variants: ["daman", "garantie"] },
  { arabizi: "khaser", ar: "خاسر", fr: "cassé / défectueux", en: "broken / defective", category: "commerce", region: "national", variants: ["mkhsour", "harss", "mharss"] },
  { arabizi: "retour", ar: "إرجاع", fr: "retour", en: "return (RTS)", category: "commerce", region: "national", variants: ["rja3", "irja3", "rebour"] },
  { arabizi: "remboursement", ar: "استرجاع المبلغ", fr: "remboursement", en: "refund", category: "commerce", region: "national", variants: ["rja3 flous"] },
  { arabizi: "stock", ar: "مخزون", fr: "stock / disponible", en: "inventory / in stock", category: "commerce", region: "national", variants: ["kayn", "disponible", "salat"] },
  { arabizi: "facture", ar: "فاتورة", fr: "facture", en: "invoice", category: "commerce", region: "national", variants: ["fatora", "devis", "bon"] },
  { arabizi: "gros", ar: "بالجملة", fr: "vente en gros", en: "wholesale", category: "commerce", region: "national", variants: ["jomla", "detail"] },
  { arabizi: "client", ar: "زبون", fr: "client", en: "customer", category: "commerce", region: "national", variants: ["zboun", "klyan"] },
  { arabizi: "hanout", ar: "حانوت", fr: "boutique / épicerie", en: "shop / corner store", category: "commerce", region: "national", variants: ["ma7al", "mahl"] },
  { arabizi: "souk", ar: "سوق", fr: "marché", en: "market", category: "commerce", region: "national", variants: ["so9", "souq"] },

  // Delivery & Logistics
  { arabizi: "livraison", ar: "توصيل", fr: "livraison", en: "delivery", category: "delivery", region: "national", variants: ["livr", "tawsil", "livreur"] },
  { arabizi: "livreur", ar: "موزع", fr: "livreur", en: "courier / driver", category: "delivery", region: "national", variants: ["livrur", "chifor"] },
  { arabizi: "colis", ar: "طرد", fr: "colis", en: "parcel / package", category: "delivery", region: "national", variants: ["lcolis", "ammana"] },
  { arabizi: "3onwan", ar: "عنوان", fr: "adresse", en: "address", category: "delivery", region: "national", variants: ["l3onwan", "adresse", "adr"] },
  { arabizi: "bd", ar: "شارع", fr: "boulevard / avenue", en: "boulevard", category: "delivery", region: "national", variants: ["blvd", "av", "chari3"] },
  { arabizi: "zenqa", ar: "زنقة", fr: "rue", en: "street", category: "delivery", region: "national", variants: ["zanka", "rue", "derb"] },
  { arabizi: "derb", ar: "درب", fr: "ruelle / impasse", en: "alley / lane", category: "delivery", region: "national" },
  { arabizi: "hay", ar: "حي", fr: "quartier", en: "neighborhood / district", category: "delivery", region: "national", variants: ["7ay", "quartier"] },
  { arabizi: "imm", ar: "عمارة", fr: "immeuble", en: "building", category: "delivery", region: "national", variants: ["3imara", "batiment", "bat"] },
  { arabizi: "cha9a", ar: "شقة", fr: "appartement", en: "apartment", category: "delivery", region: "national", variants: ["apt", "appt", "chaka"] },
  { arabizi: "etage", ar: "طابق", fr: "étage", en: "floor", category: "delivery", region: "national", variants: ["tabaq", "etg", "tabeq"] },
  { arabizi: "res", ar: "إقامة", fr: "résidence", en: "residential complex", category: "delivery", region: "national", variants: ["iqama", "i9ama", "residence"] },
  { arabizi: "lot", ar: "تجزئة", fr: "lotissement", en: "subdivision / lot", category: "delivery", region: "national", variants: ["tajzi2a", "lotissement"] },
  { arabizi: "mawsalnich", ar: "ماوصلنيش", fr: "je n'ai pas reçu", en: "I did not receive it", category: "delivery", region: "national", variants: ["mazal", "t3attel"] },
  { arabizi: "wasel", ar: "وصل", fr: "arrivé / livré", en: "arrived / delivered", category: "delivery", region: "national", variants: ["wssel", "wsel"] },
  { arabizi: "bedel", ar: "بدل", fr: "changer / modifier", en: "change / swap", category: "delivery", region: "national", variants: ["bdel", "changer"] },
  { arabizi: "sift", ar: "صيفط", fr: "envoyer", en: "send / ship", category: "delivery", region: "national", variants: ["syft", "sft", "resl"] },
  { arabizi: "goudron", ar: "كودرون", fr: "route goudronnée", en: "paved road", category: "delivery", region: "national" },
  { arabizi: "triq", ar: "طريق", fr: "route", en: "road / way", category: "delivery", region: "national", variants: ["tri9", "autoroute"] },
  { arabizi: "qrib", ar: "قريب", fr: "proche / près de", en: "near / close", category: "direction", region: "national", variants: ["9rib", "hda", "hdaya"] },
  { arabizi: "b3id", ar: "بعيد", fr: "loin", en: "far", category: "direction", region: "national", variants: ["ba3id"] },
  { arabizi: "liman", ar: "ليمن", fr: "à droite", en: "right", category: "direction", region: "national", variants: ["lymen"] },
  { arabizi: "lisser", ar: "ليسر", fr: "à gauche", en: "left", category: "direction", region: "national", variants: ["lysr"] },
  { arabizi: "nichan", ar: "نيشان", fr: "tout droit / exact", en: "straight ahead / directly", category: "direction", region: "national", variants: ["toul", "direct"] },

  // Time & Scheduling
  { arabizi: "lyoum", ar: "اليوم", fr: "aujourd'hui", en: "today", category: "time", region: "national", variants: ["lyoma", "alyoum"] },
  { arabizi: "ghda", ar: "غدا", fr: "demain", en: "tomorrow", category: "time", region: "national", variants: ["ghada", "demain"] },
  { arabizi: "lbareh", ar: "البارح", fr: "hier", en: "yesterday", category: "time", region: "national", variants: ["lbar7", "bareh"] },
  { arabizi: "sbah", ar: "صباح", fr: "matin", en: "morning", category: "time", region: "national", variants: ["sbah lkhir", "f sbah"] },
  { arabizi: "l3chiya", ar: "العشية", fr: "après-midi", en: "afternoon", category: "time", region: "national", variants: ["3chiya", "l3shiya"] },
  { arabizi: "lil", ar: "ليل", fr: "soir / nuit", en: "evening / night", category: "time", region: "national", variants: ["f lil", "lila"] },
  { arabizi: "b3d gheda", ar: "بعد غدا", fr: "après-demain", en: "day after tomorrow", category: "time", region: "national" },
  { arabizi: "simana", ar: "سيمانة", fr: "semaine", en: "week", category: "time", region: "national", variants: ["osbou3", "semaine"] },
  { arabizi: "chhar", ar: "شهر", fr: "mois", en: "month", category: "time", region: "national", variants: ["shhar"] },
  { arabizi: "3am", ar: "عام", fr: "année", en: "year", category: "time", region: "national", variants: ["sana"] },

  // Banking, Finance & Admin
  { arabizi: "lbanka", ar: "البنك", fr: "banque", en: "bank", category: "banking", region: "national", variants: ["bank", "banka"] },
  { arabizi: "rib", ar: "بيان الحساب البنكي", fr: "RIB (24 chiffres)", en: "Moroccan bank account ID", category: "banking", region: "national" },
  { arabizi: "virement", ar: "تحويل بنكي", fr: "virement bancaire", en: "wire transfer", category: "banking", region: "national", variants: ["versement", "tahwil"] },
  { arabizi: "kredi", ar: "قرض", fr: "crédit / prêt", en: "loan / credit", category: "banking", region: "national", variants: ["9ard", "salaf"] },
  { arabizi: "dariba", ar: "ضريبة", fr: "impôt / taxe", en: "tax", category: "admin", region: "national", variants: ["tva", "ir", "is"] },
  { arabizi: "la carte", ar: "البطاقة الوطنية", fr: "CIN / CNIE", en: "national ID card", category: "admin", region: "national", variants: ["cin", "cnie", "bitaqa"] },
  { arabizi: "chahada", ar: "شهادة", fr: "certificat / attestation", en: "certificate", category: "admin", region: "national", variants: ["attestation", "watiqa"] },
  { arabizi: "moqata3a", ar: "مقاطعة", fr: "arrondissement / commune", en: "district office / legalization", category: "admin", region: "national", variants: ["m9at3a", "legalisation"] },
  { arabizi: "wikalat", ar: "وكالة", fr: "agence", en: "agency / branch", category: "admin", region: "national", variants: ["agence", "wakala"] },
  { arabizi: "chari3a", ar: "شركة", fr: "entreprise / société", en: "company", category: "admin", region: "national", variants: ["charika", "societe", "ste"] },
  { arabizi: "moqawil", ar: "مقاول ذاتي", fr: "auto-entrepreneur", en: "sole proprietor / freelancer", category: "admin", region: "national", variants: ["auto entrepreneur", "ae"] },
  { arabizi: "diwana", ar: "الجمارك", fr: "douane", en: "customs", category: "admin", region: "national", variants: ["douane", "jamarik"] },

  // Numbers (spoken Moroccan Darija)
  { arabizi: "wahed", ar: "واحد", fr: "un (1)", en: "one", category: "number", region: "national", variants: ["w7d", "wahd"] },
  { arabizi: "jouj", ar: "جوج", fr: "deux (2)", en: "two", category: "number", region: "national", variants: ["zouj", "jooj"] },
  { arabizi: "tlata", ar: "تلاتة", fr: "trois (3)", en: "three", category: "number", region: "national", variants: ["tleta"] },
  { arabizi: "rb3a", ar: "ربعة", fr: "quatre (4)", en: "four", category: "number", region: "national", variants: ["reb3a"] },
  { arabizi: "khamsa", ar: "خمسة", fr: "cinq (5)", en: "five", category: "number", region: "national", variants: ["5amsa"] },
  { arabizi: "setta", ar: "ستة", fr: "six (6)", en: "six", category: "number", region: "national", variants: ["sta"] },
  { arabizi: "seb3a", ar: "سبعة", fr: "sept (7)", en: "seven", category: "number", region: "national", variants: ["sb3a"] },
  { arabizi: "tmenya", ar: "تمنية", fr: "huit (8)", en: "eight", category: "number", region: "national" },
  { arabizi: "ts3oud", ar: "تسعود", fr: "neuf (9)", en: "nine", category: "number", region: "national", variants: ["tes3od"] },
  { arabizi: "3achra", ar: "عشرة", fr: "dix (10)", en: "ten", category: "number", region: "national", variants: ["3chra"] },
  { arabizi: "miya", ar: "مية", fr: "cent (100)", en: "hundred", category: "number", region: "national", variants: ["mya"] },
  { arabizi: "alf", ar: "ألف", fr: "mille (1,000)", en: "thousand", category: "number", region: "national" },

  // Tech & Telecom
  { arabizi: "nmera", ar: "نمرة", fr: "numéro", en: "number (phone)", category: "tech", region: "national", variants: ["nmra", "tel", "numero"] },
  { arabizi: "rezo", ar: "ريزو", fr: "réseau", en: "network / signal", category: "tech", region: "national", variants: ["reseau", "chabaka"] },
  { arabizi: "recharge", ar: "تعبئة", fr: "recharge mobile", en: "mobile top-up", category: "tech", region: "national", variants: ["ta3bi2a", "rocharj"] },
  { arabizi: "karta", ar: "كارطة", fr: "carte SIM / bancaire", en: "SIM / card", category: "tech", region: "national", variants: ["puce", "sim"] },
  { arabizi: "wifi", ar: "ويفي", fr: "Wi-Fi / fibre", en: "Wi-Fi / fiber internet", category: "tech", region: "national", variants: ["fibre", "adsl"] },
  { arabizi: "localisation", ar: "الموقع", fr: "localisation GPS", en: "GPS pin / location", category: "tech", region: "national", variants: ["loc", "position", "mawqi3"] },
  { arabizi: "msg", ar: "رسالة", fr: "message", en: "message", category: "tech", region: "national", variants: ["message", "risala"] },
  { arabizi: "call", ar: "اتصال", fr: "appel / sonner", en: "phone call", category: "tech", region: "national", variants: ["soni", "3ayet", "atasel"] },
];

export function searchDarijaCorpus(
  query: string,
  options: { readonly category?: LexiconCategory; readonly region?: DialectRegion } = {}
): DarijaLexeme[] {
  const q = query.trim().toLowerCase();
  return DARIJA_CORPUS_LEXICON.filter((entry) => {
    if (options.category && entry.category !== options.category) return false;
    if (options.region && entry.region !== options.region && entry.region !== "national") return false;
    if (!q) return true;
    return (
      entry.arabizi.toLowerCase().includes(q) ||
      entry.fr.toLowerCase().includes(q) ||
      entry.en.toLowerCase().includes(q) ||
      entry.ar.includes(query.trim()) ||
      (entry.variants?.some((v) => v.toLowerCase().includes(q)) ?? false)
    );
  });
}

/** Convert Moroccan Rial amounts (1 MAD = 20 rial; 1,000 rial = 50 DH) ↔ MAD. */
export function rialToMad(rial: number): number {
  return Number((rial / 20).toFixed(2));
}

export function madToRial(mad: number): number {
  return Math.round(mad * 20);
}

/** Parse spoken Moroccan price strings like "200 dh", "4000 ryal", "1500 frank" (1 DH = 100 frank/centimes). */
export function parseMoroccanMoneyPhrase(text: string): { readonly amountMad: number; readonly unit: "mad" | "rial" | "centime" } | null {
  const s = text.toLowerCase().replace(/,/g, ".");
  const rialM = /(\d+(?:\.\d+)?)\s*(?:ryal|rial|ريال)\b/.exec(s);
  if (rialM?.[1]) return { amountMad: rialToMad(Number(rialM[1])), unit: "rial" };
  const frkM = /(\d+(?:\.\d+)?)\s*(?:frank|franc|centimes?|سنتيم|فرنك)\b/.exec(s);
  if (frkM?.[1]) return { amountMad: Number((Number(frkM[1]) / 100).toFixed(2)), unit: "centime" };
  const madM = /(\d+(?:\.\d+)?)\s*(?:dhs?|mad|derham|درهم|دراهم)\b/.exec(s);
  if (madM?.[1]) return { amountMad: Number(Number(madM[1]).toFixed(2)), unit: "mad" };
  return null;
}
