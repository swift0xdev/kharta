/**
 * Complete IRCAM Neo-Tifinagh bidirectional transliterator & Moroccan toponym etymology decoder.
 */

const TIFINAGH_TO_LATIN: Readonly<Record<string, string>> = {
  "ⴰ": "a", "ⴱ": "b", "ⴳ": "g", "ⴴ": "g", "ⴵ": "dj", "ⴶ": "dj",
  "ⴷ": "d", "ⴸ": "d", "ⴹ": "ḍ", "ⴺ": "ḍ", "ⴻ": "e", "ⴼ": "f",
  "ⴽ": "k", "ⴾ": "k", "ⴿ": "k", "ⵀ": "h", "ⵁ": "h", "ⵂ": "h",
  "ⵃ": "ḥ", "ⵄ": "ɛ", "ⵅ": "x", "ⵆ": "x", "ⵇ": "q", "ⵈ": "q",
  "ⵉ": "i", "ⵊ": "j", "ⵋ": "j", "ⵌ": "j", "ⵍ": "l",
  "ⵎ": "m", "ⵏ": "n", "ⵐ": "ny", "ⵑ": "ng", "ⵒ": "p",
  "ⵕ": "ṛ", "ⵔ": "r", "ⵖ": "ɣ", "ⵗ": "ɣ", "ⵘ": "ɣ", "ⵙ": "s",
  "ⵚ": "ṣ", "ⵛ": "c", "ⵜ": "t", "ⵝ": "t", "ⵞ": "tc", "ⵟ": "ṭ",
  "ⵠ": "v", "ⵡ": "w", "ⵢ": "y", "ⵣ": "z", "ⵤ": "z", "ⵥ": "ẓ",
  "ⵯ": "ʷ",
};

const LATIN_TO_TIFINAGH: Readonly<Record<string, string>> = {
  a: "ⴰ", b: "ⴱ", c: "ⵛ", d: "ⴷ", "ḍ": "ⴹ", e: "ⴻ", f: "ⴼ",
  g: "ⴳ", h: "ⵀ", "ḥ": "ⵃ", "ɛ": "ⵄ", i: "ⵉ", j: "ⵊ", k: "ⴽ",
  l: "ⵍ", m: "ⵎ", n: "ⵏ", o: "ⵓ", p: "ⵒ", q: "ⵇ", r: "ⵔ",
  "ṛ": "ⵕ", s: "ⵙ", "ṣ": "ⵚ", t: "ⵜ", "ṭ": "ⵟ", u: "ⵓ", v: "ⵠ",
  w: "ⵡ", x: "ⵅ", y: "ⵢ", z: "ⵣ", "ẓ": "ⵥ", "ɣ": "ⵖ",
};

const TIFINAGH_TO_ARABIC: Readonly<Record<string, string>> = {
  "ⴰ": "ا", "ⴱ": "ب", "ⴳ": "ك", "ⴷ": "د", "ⴹ": "ض", "ⴻ": "ـ",
  "ⴼ": "ف", "ⴽ": "ك", "ⵀ": "ه", "ⵃ": "ح", "ⵄ": "ع", "ⵅ": "خ",
  "ⵇ": "ق", "ⵉ": "ي", "ⵊ": "ج", "ⵍ": "ل", "ⵎ": "م", "ⵏ": "ن",
  "ⵔ": "ر", "ⵕ": "ر", "ⵖ": "غ", "ⵙ": "س", "ⵚ": "ص", "ⵛ": "ش",
  "ⵜ": "ت", "ⵟ": "ط", "ⵡ": "و", "ⵢ": "ي", "ⵣ": "ز", "ⵥ": "ز",
  "ⵯ": "و",
};

export function tifinaghToLatinIrcam(input: string): string {
  let out = "";
  for (const ch of input) out += TIFINAGH_TO_LATIN[ch] ?? ch;
  return out;
}

export function latinToTifinaghIrcam(input: string): string {
  const s = input
    .toLowerCase()
    .replaceAll("kh", "x")
    .replaceAll("gh", "ɣ")
    .replaceAll("sh", "c")
    .replaceAll("ch", "c")
    .replaceAll("ou", "u");
  let out = "";
  for (const ch of s) out += LATIN_TO_TIFINAGH[ch] ?? ch;
  return out;
}

export function tifinaghToArabicApprox(input: string): string {
  let out = "";
  for (const ch of input) out += TIFINAGH_TO_ARABIC[ch] ?? ch;
  return out.replace(/ـ/g, "");
}

export interface ToponymRoot {
  readonly prefix: string;
  readonly origin: "Amazigh" | "Arabic" | "Mixed" | "Iberian/Latin";
  readonly original: string;
  readonly meaningFr: string;
  readonly meaningEn: string;
  readonly examples: readonly string[];
}

export const MOROCCO_TOPONYM_ROOTS: readonly ToponymRoot[] = [
  { prefix: "ait", origin: "Amazigh", original: "ⴰⵢⵜ (Ayt)", meaningFr: "enfants / tribu / descendants de", meaningEn: "people / clan / children of", examples: ["Aït Benhaddou", "Aït Melloul", "Aït Baha"] },
  { prefix: "tizi", origin: "Amazigh", original: "ⵜⵉⵣⵉ (Tizi)", meaningFr: "col de montagne", meaningEn: "mountain pass", examples: ["Tizi n'Tichka", "Tizi n'Test", "Tizi Ouzli"] },
  { prefix: "ighrem", origin: "Amazigh", original: "ⵉⵖⵔⵎ (Iɣerm)", meaningFr: "village fortifié / grenier collectif", meaningEn: "fortified village / granary", examples: ["Ighrem", "Tighremt"] },
  { prefix: "aghbalou", origin: "Amazigh", original: "ⴰⵖⴱⴰⵍⵓ (Aɣbalu)", meaningFr: "source d'eau", meaningEn: "water spring", examples: ["Aghbalou", "Aghbalou n'Kerdous"] },
  { prefix: "assif", origin: "Amazigh", original: "ⴰⵙⵉⴼ (Asif)", meaningFr: "rivière / oued", meaningEn: "river / stream", examples: ["Assif Melloul", "Assif n'Aït Bouguemez"] },
  { prefix: "adrar", origin: "Amazigh", original: "ⴰⴷⵔⴰⵔ (Adrar)", meaningFr: "montagne", meaningEn: "mountain", examples: ["Adrar", "Idraren (Atlas)"] },
  { prefix: "agadir", origin: "Amazigh", original: "ⴰⴳⴰⴷⵉⵔ (Agadir)", meaningFr: "grenier fortifié / citadelle", meaningEn: "fortified citadel / storehouse", examples: ["Agadir", "Agadir Melloul"] },
  { prefix: "ifrane", origin: "Amazigh", original: "ⵉⴼⵔⴰⵏ (Ifran)", meaningFr: "grottes / cavernes", meaningEn: "caves", examples: ["Ifrane", "Ifrane Atlas Saghir"] },
  { prefix: "taza", origin: "Amazigh", original: "ⵜⴰⵣⴰ (Taza)", meaningFr: "trouée / passage stratégique", meaningEn: "gap / strategic mountain corridor", examples: ["Taza"] },
  { prefix: "tittawin", origin: "Amazigh", original: "ⵜⵉⵟⵟⴰⵡⵉⵏ (Tiṭṭawin)", meaningFr: "les sources / les yeux", meaningEn: "the springs / eyes", examples: ["Tétouan"] },
  { prefix: "anfa", origin: "Amazigh", original: "ⴰⵏⴼⴰ (Anfa)", meaningFr: "colline / hauteur", meaningEn: "hill / high ground", examples: ["Anfa (Casablanca)"] },
  { prefix: "oued", origin: "Arabic", original: "واد (Wād)", meaningFr: "cours d'eau / vallée", meaningEn: "river / valley / wadi", examples: ["Oued Zem", "Oued Eddahab", "Oued Noun"] },
  { prefix: "bou", origin: "Arabic", original: "بو (Bū)", meaningFr: "celui qui possède / lieu de", meaningEn: "possessor of / place characterized by", examples: ["Boujdour", "Bouznika", "Boumalne", "Bouarfa"] },
  { prefix: "bni", origin: "Arabic", original: "بني (Banī)", meaningFr: "tribu / fils de", meaningEn: "tribe / sons of", examples: ["Béni Mellal", "Bni Bouayach", "Bni Ansar"] },
  { prefix: "beni", origin: "Arabic", original: "بني (Banī)", meaningFr: "tribu / fils de", meaningEn: "tribe / sons of", examples: ["Béni Mellal", "Benslimane"] },
  { prefix: "dar", origin: "Arabic", original: "دار (Dār)", meaningFr: "maison / demeure", meaningEn: "house / residence", examples: ["Dar El Beida (Casablanca)", "Dar Bouazza", "Dar Kebdani"] },
  { prefix: "ksar", origin: "Arabic", original: "قصر (Qaṣr)", meaningFr: "village fortifié saharien / palais", meaningEn: "fortified earthen village / castle", examples: ["Ksar El Kébir", "Ksar Sghir"] },
  { prefix: "kasbah", origin: "Arabic", original: "قصبة (Qaṣaba)", meaningFr: "citadelle / forteresse", meaningEn: "citadel / fortress", examples: ["Kasbah Tadla", "Kasbah des Oudayas"] },
  { prefix: "sidi", origin: "Arabic", original: "سيدي (Sīdī)", meaningFr: "saint / maître (toponyme maraboutique)", meaningEn: "honorific / saintly patron place", examples: ["Sidi Kacem", "Sidi Slimane", "Sidi Ifni", "Sidi Bennour"] },
  { prefix: "moulay", origin: "Arabic", original: "مولاي (Mūlāy)", meaningFr: "mon seigneur (royal / idrisside)", meaningEn: "noble / royal honorific", examples: ["Moulay Idriss Zerhoun", "Moulay Bousselham", "Moulay Yacoub"] },
  { prefix: "ain", origin: "Arabic", original: "عين (ʿAyn)", meaningFr: "source", meaningEn: "natural spring", examples: ["Aïn Sebaâ", "Aïn Chock", "Aïn Taoujdate"] },
  { prefix: "jbel", origin: "Arabic", original: "جبل (Jabal)", meaningFr: "montagne", meaningEn: "mountain", examples: ["Jbel Toubkal", "Jbel Saghro", "Jbel Moussa"] },
  { prefix: "ras", origin: "Arabic", original: "رأس (Raʾs)", meaningFr: "cap / sommet", meaningEn: "cape / headland / peak", examples: ["Ras El Ma", "Ras El Aïn"] },
  { prefix: "bab", origin: "Arabic", original: "باب (Bāb)", meaningFr: "porte (médina)", meaningEn: "historic city gate", examples: ["Bab Bou Jeloud", "Bab Mansour", "Bab Berred"] },
  { prefix: "souk", origin: "Arabic", original: "سوق (Sūq)", meaningFr: "marché hebdomadaire", meaningEn: "weekly rural market", examples: ["Souk El Arbaa", "Souk Sebt"] },
  { prefix: "khemis", origin: "Arabic", original: "الخميس (Al-Khamīs)", meaningFr: "marché du jeudi", meaningEn: "Thursday market town", examples: ["Khémisset", "Khemis Zemamra"] },
  { prefix: "arbaa", origin: "Arabic", original: "الأربعاء (Al-Arbiʿāʾ)", meaningFr: "marché du mercredi", meaningEn: "Wednesday market town", examples: ["Souk El Arbaa", "El Arbaa n'Aït Ahmed"] },
  { prefix: "sebt", origin: "Arabic", original: "السبت (As-Sabt)", meaningFr: "marché du samedi", meaningEn: "Saturday market town", examples: ["Sebt Gzoula", "Souk Sebt"] },
  { prefix: "had", origin: "Arabic", original: "الأحد (Al-Aḥad)", meaningFr: "marché du dimanche", meaningEn: "Sunday market town", examples: ["Had Soualem", "Had Draa"] },
  { prefix: "cap", origin: "Iberian/Latin", original: "Cap / Cabo", meaningFr: "cap maritime", meaningEn: "maritime cape", examples: ["Cap Spartel", "Cap Rhir", "Cap Blanc"] },
];

export function analyzeToponymEtymology(placeName: string): ToponymRoot[] {
  const norm = placeName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’-]+/g, " ")
    .trim();
  const tokens = norm.split(/\s+/).filter(Boolean);
  const hits: ToponymRoot[] = [];
  const seen = new Set<string>();
  for (const root of MOROCCO_TOPONYM_ROOTS) {
    if (tokens.includes(root.prefix) || norm === root.prefix || norm.startsWith(`${root.prefix} `)) {
      if (!seen.has(root.original)) {
        seen.add(root.original);
        hits.push(root);
      }
    }
  }
  return hits;
}
