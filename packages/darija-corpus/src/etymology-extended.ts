/**
 * Extended Moroccan Toponym Etymology Roots (Amazigh, Arabic & Andalusian/Iberian layers).
 * Complements `MOROCCO_TOPONYM_ROOTS` in `tifinagh.ts`.
 */

export interface ExtendedToponymRoot {
  readonly prefix: string;
  readonly origin: "Amazigh" | "Arabic" | "Iberian/Latin" | "Hybrid";
  readonly tifinagh?: string;
  readonly ar: string;
  readonly meaning: string;
  readonly examples: readonly string[];
}

export const EXTENDED_TOPONYM_ROOTS: readonly ExtendedToponymRoot[] = [
  { prefix: "ain", origin: "Arabic", ar: "عين", meaning: "natural water spring", examples: ["Aïn Diab", "Aïn Sebaâ", "Aïn Leuh"] },
  { prefix: "bab", origin: "Arabic", ar: "باب", meaning: "city gate / monumental portal", examples: ["Bab Bou Jeloud", "Bab El Had", "Bab Mansour"] },
  { prefix: "ben", origin: "Arabic", ar: "بن", meaning: "son of / lineage settlement", examples: ["Benguérir", "Benslimane", "Ben Ahmed"] },
  { prefix: "ber", origin: "Arabic", ar: "بر", meaning: "plain / well / lineage", examples: ["Berrechid", "Berkane"] },
  { prefix: "bir", origin: "Arabic", ar: "بير", meaning: "water well", examples: ["Bir Jdid", "Bir Gandouz", "Bir Anzarane"] },
  { prefix: "bordj", origin: "Arabic", ar: "برج", meaning: "watchtower / bastion", examples: ["Borj Nord", "Borj Sud"] },
  { prefix: "bou", origin: "Arabic", ar: "بو", meaning: "possessor of / characterized by", examples: ["Boujdour", "Bouznika", "Boulemane"] },
  { prefix: "casablanca", origin: "Iberian/Latin", ar: "الدار البيضاء", meaning: "white house (historic Anfa port)", examples: ["Casablanca", "Anfa"] },
  { prefix: "chef", origin: "Amazigh", tifinagh: "ⵉⵛⵛ", ar: "شف", meaning: "horns / twin mountain peaks", examples: ["Chefchaouen"] },
  { prefix: "chichaoua", origin: "Amazigh", tifinagh: "ⵛⵉⵛⴰⵡⴰ", ar: "شيشاوة", meaning: "valley of springs/streams", examples: ["Chichaoua"] },
  { prefix: "dakhla", origin: "Arabic", ar: "الداخلة", meaning: "peninsula / inner bay", examples: ["Dakhla"] },
  { prefix: "douar", origin: "Arabic", ar: "دوار", meaning: "rural circular hamlet", examples: ["Douar El Kora", "Douar Iziki"] },
  { prefix: "el", origin: "Arabic", ar: "ال", meaning: "definite article 'the'", examples: ["El Jadida", "El Hoceima", "El Hajeb"] },
  { prefix: "errachidia", origin: "Arabic", ar: "الرشيدية", meaning: "city of Moulay Rachid (historic Ksar Es-Souk)", examples: ["Errachidia"] },
  { prefix: "essaouira", origin: "Arabic", ar: "الصويرة", meaning: "little rampart / well-designed wall (Mogador)", examples: ["Essaouira"] },
  { prefix: "foum", origin: "Arabic", ar: "فم", meaning: "mouth of a gorge or canyon", examples: ["Foum Zguid", "Foum El Hisn"] },
  { prefix: "gorges", origin: "Iberian/Latin", ar: "مضيق", meaning: "narrow canyon passage", examples: ["Gorges du Todra", "Gorges du Dadès"] },
  { prefix: "guel", origin: "Amazigh", tifinagh: "ⴰⴳⵍⵎ", ar: "كل", meaning: "highland pond / basin", examples: ["Guelmim", "Gueltat Zemmour"] },
  { prefix: "had", origin: "Arabic", ar: "حد", meaning: "Sunday weekly market", examples: ["Had Soualem", "Had Draa"] },
  { prefix: "hassan", origin: "Arabic", ar: "حسان", meaning: "historic royal/lineage honorific", examples: ["Hassan (Rabat)"] },
  { prefix: "hay", origin: "Arabic", ar: "حي", meaning: "modern residential neighborhood", examples: ["Hay Riad", "Hay Hassani", "Hay Mohammadi"] },
  { prefix: "ifrane", origin: "Amazigh", tifinagh: "ⵉⴼⵔⴰⵏ", ar: "إفران", meaning: "caves (plural of ifri)", examples: ["Ifrane", "Ifrane Atlas Saghir"] },
  { prefix: "ighil", origin: "Amazigh", tifinagh: "ⵉⵖⵉⵍ", ar: "إغيل", meaning: "ridge / arm of a mountain", examples: ["Ighil M'Goun"] },
  { prefix: "im", origin: "Amazigh", tifinagh: "ⵉⵎⵉ", ar: "إمي", meaning: "gate / opening / mountain pass mouth", examples: ["Imintanoute", "Imilchil", "Imsouane"] },
  { prefix: "inezgane", origin: "Amazigh", tifinagh: "ⵉⵏⵣⴳⴳⴰⵏ", ar: "إنزكان", meaning: "meeting place / market crossroads", examples: ["Inezgane"] },
  { prefix: "jbel", origin: "Arabic", ar: "جبل", meaning: "mountain", examples: ["Jbel Toubkal", "Jbel Saghro", "Jbel Musa"] },
  { prefix: "kelaa", origin: "Arabic", ar: "قلعة", meaning: "citadel / fortress", examples: ["El Kelâa des Sraghna", "Kelaat M'Gouna"] },
  { prefix: "khemis", origin: "Arabic", ar: "خميس", meaning: "Thursday weekly market", examples: ["Khémisset", "Khemis Zemamra"] },
  { prefix: "khouribga", origin: "Hybrid", ar: "خريبكة", meaning: "ruins / stony plateau", examples: ["Khouribga"] },
  { prefix: "laayoune", origin: "Arabic", ar: "العيون", meaning: "the water springs", examples: ["Laâyoune"] },
  { prefix: "larache", origin: "Hybrid", ar: "العرائش", meaning: "trellises / garden arbors (Lixus)", examples: ["Larache"] },
  { prefix: "marrakech", origin: "Amazigh", tifinagh: "ⵎⵕⵕⴰⴽⵛ", ar: "مراكش", meaning: "land of God (Amur n Wakush)", examples: ["Marrakech"] },
  { prefix: "mech", origin: "Arabic", ar: "مشرع", meaning: "river ford / crossing", examples: ["Mechra Bel Ksiri"] },
  { prefix: "meknes", origin: "Amazigh", tifinagh: "ⵎⴽⵏⴰⵙ", ar: "مكناس", meaning: "Miknasa Amazigh confederation", examples: ["Meknès"] },
  { prefix: "midelt", origin: "Amazigh", tifinagh: "ⵎⵉⴷⵍⵜ", ar: "ميدلت", meaning: "middle plateau between High & Middle Atlas", examples: ["Midelt"] },
  { prefix: "nador", origin: "Amazigh", tifinagh: "ⵏⵏⴰⴹⵓⵔ", ar: "الناظور", meaning: "lookout / watch-point (from Nadar)", examples: ["Nador"] },
  { prefix: "ouarzazate", origin: "Amazigh", tifinagh: "ⵡⴰⵔⵣⴰⵣⴰⵜ", ar: "ورزازات", meaning: "without noise / gateway of the desert", examples: ["Ouarzazate"] },
  { prefix: "oujda", origin: "Arabic", ar: "وجدة", meaning: "gateway / found spring settlement", examples: ["Oujda"] },
  { prefix: "rabat", origin: "Arabic", ar: "الرباط", meaning: "fortified monastery / ribat", examples: ["Rabat"] },
  { prefix: "safi", origin: "Amazigh", tifinagh: "ⴰⵙⴼⵉ", ar: "آسفي", meaning: "flood-channel / river mouth (Asfi)", examples: ["Safi"] },
  { prefix: "sale", origin: "Hybrid", ar: "سلا", meaning: "historic Sala Colonia estuary", examples: ["Salé"] },
  { prefix: "sebt", origin: "Arabic", ar: "سبت", meaning: "Saturday weekly market", examples: ["Sebt Gzoula", "Sebt El Maârif"] },
  { prefix: "skhirat", origin: "Arabic", ar: "الصخيرات", meaning: "little coastal rocks", examples: ["Skhirat"] },
  { prefix: "souk", origin: "Arabic", ar: "سوق", meaning: "weekly market town", examples: ["Souk El Arbaa", "Souk Larbaa"] },
  { prefix: "tafraout", origin: "Amazigh", tifinagh: "ⵜⴰⴼⵔⴰⵡⵜ", ar: "تافراوت", meaning: "trough / basin encircled by granite", examples: ["Tafraout"] },
  { prefix: "tagh", origin: "Amazigh", tifinagh: "ⵜⴰⵖⴰⵣⵓⵜ", ar: "تاغ", meaning: "high valley / coastal terrace", examples: ["Taghazout", "Taghia"] },
  { prefix: "tanger", origin: "Hybrid", tifinagh: "ⵟⴰⵏⵊⴰ", ar: "طنجة", meaning: "ancient Tingis (Tingi Amazigh legend)", examples: ["Tanger"] },
  { prefix: "tarfaya", origin: "Hybrid", ar: "طرفاية", meaning: "coastal tamarisk point", examples: ["Tarfaya"] },
  { prefix: "taroudant", origin: "Amazigh", tifinagh: "ⵜⴰⵔⵓⴷⴰⵏⵜ", ar: "تارودانت", meaning: "river-bend fortress of Souss", examples: ["Taroudant"] },
  { prefix: "taza", origin: "Amazigh", tifinagh: "ⵜⴰⵣⴰ", ar: "تازة", meaning: "mountain pass / corridor between Rif & Atlas", examples: ["Taza"] },
  { prefix: "tetouan", origin: "Amazigh", tifinagh: "ⵜⵉⵟⵟⴰⵡⵉⵏ", ar: "تطوان", meaning: "the eyes / the springs (Tittawin)", examples: ["Tétouan"] },
  { prefix: "tif", origin: "Amazigh", tifinagh: "ⵜⵉⴼ", ar: "تيف", meaning: "crest / dawn / plateau", examples: ["Tiflet", "Tifnit"] },
  { prefix: "tiznit", origin: "Amazigh", tifinagh: "ⵜⵉⵣⵏⵉⵜ", ar: "تيزنيت", meaning: "low plain / oasis basin", examples: ["Tiznit"] },
  { prefix: "tlata", origin: "Arabic", ar: "ثلاثاء", meaning: "Tuesday weekly market", examples: ["Tlat Loulad", "Tleta Bouguedra"] },
  { prefix: "zagora", origin: "Amazigh", tifinagh: "ⵜⴰⵣⴰⴳⵓⵔⵜ", ar: "زاكورة", meaning: "twin mountain / dry peak", examples: ["Zagora"] },
];

export function lookupExtendedToponym(placeName: string): readonly ExtendedToponymRoot[] {
  const norm = placeName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’-]/g, " ")
    .trim();
  if (!norm) return [];
  return EXTENDED_TOPONYM_ROOTS.filter(
    (r) =>
      norm.includes(r.prefix) ||
      r.examples.some((ex) => ex.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(norm))
  );
}
