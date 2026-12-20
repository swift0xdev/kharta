/**
 * Regional Moroccan Darija Variants:
 * - Shamal (Tanger, Tétouan, Chefchaouen, Larache)
 * - Oriental (Oujda, Berkane, Nador, Taourirt)
 * - Souss / Haouz (Agadir, Marrakech, Taroudant, Essaouira)
 * - Sahara / Hassaniya (Laâyoune, Dakhla, Guelmim, Tan-Tan)
 * - Central (Casablanca, Rabat, Fès, Meknès)
 */
import type { DarijaLexeme, DialectRegion, LexiconCategory } from "./lexicon.js";

type RegionalTuple = readonly [string, string, string, string, LexiconCategory, DialectRegion, (readonly string[])?];

function expand(rows: readonly RegionalTuple[]): readonly DarijaLexeme[] {
  return rows.map(([arabizi, ar, fr, en, category, region, variants]) => ({
    arabizi,
    ar,
    fr,
    en,
    category,
    region,
    ...(variants ? { variants } : {}),
  }));
}

const REGIONAL_ROWS: readonly RegionalTuple[] = [
  // Shamal (North: Tanger / Tétouan / Chefchaouen)
  ["a khay", "أ خاي", "mon frère", "bro / brother", "greeting", "shamal", ["khay"]],
  ["l3ayla", "العايلة", "la fille / jeune femme", "girl / young woman", "greeting", "shamal"],
  ["l3ayel", "العايل", "le garçon / gamin", "boy / kid", "greeting", "shamal"],
  ["m3a rask", "مع راسك", "à l'aise / détends-toi", "chill / enjoy yourself", "expression", "shamal"],
  ["daba nit", "دابا نيت", "tout de suite", "right this second", "time", "shamal"],
  ["chta7", "شطح", "danser", "dance", "expression", "shamal"],
  ["faynak", "فينك", "où es-tu ?", "where are you?", "direction", "shamal"],
  ["ma 3andi ma nqol", "ما عندي ما نقول", "rien à dire / parfait", "spotless / no complaints", "expression", "shamal"],
  ["chbbar", "شبر", "attraper / prendre", "grab / catch / take", "expression", "shamal", ["chebbar"]],
  ["chari", "شاري", "acheteur / prendre le taxi", "buyer", "commerce", "shamal"],
  ["ghada", "غادا", "elle va", "she is going", "direction", "shamal"],
  ["yemma", "يما", "maman (nord / amazigh)", "mom", "greeting", "shamal"],
  ["spanya", "سبانيا", "Espagne", "Spain", "direction", "shamal"],
  ["l'auto", "لاوطو", "voiture", "car", "direction", "shamal"],
  ["playa", "بلايا", "plage (emprunt ES)", "beach", "direction", "shamal"],
  ["chiringuito", "تشيرينغيتو", "café de plage", "beach cafe", "commerce", "shamal"],
  ["blasa mziana", "بلاصة مزيانة", "bel endroit", "nice place", "direction", "shamal"],
  ["hawed", "هود", "descendre", "go down", "direction", "shamal", ["hewwed"]],
  ["bzzaf 3lik", "بزاف عليك", "trop pour toi", "way above your league", "expression", "shamal"],
  ["khbar", "خبار", "nouvelles", "news", "expression", "shamal"],
  ["lmoqata3a", "المقاطعة", "arrondissement", "district office", "admin", "shamal"],
  ["swiqa", "سويقة", "petit marché", "small street market", "commerce", "shamal"],

  // Oriental (Oujda / Berkane / Taourirt / Nador)
  ["derwek", "دروك", "maintenant", "right now", "time", "oriental", ["drwk", "dork"]],
  ["wahren", "واهران / أوك", "très bien", "alright", "expression", "oriental"],
  ["kidayr", "كيداير", "comment vas-tu", "how are you", "greeting", "oriental"],
  ["l'khatar", "الخاطر", "l'humeur / l'envie", "mood / desire", "expression", "oriental"],
  ["bessah", "بصح", "vraiment", "really / indeed", "expression", "oriental"],
  ["ma fhamtch", "ما فهمتش", "je n'ai pas compris", "I didn't understand", "expression", "oriental"],
  ["hamdolillah", "الحمد لله", "Dieu merci", "thank God / doing well", "greeting", "oriental"],
  ["3ad", "عاد", "encore / à peine", "still / just now", "time", "oriental"],
  ["ga3", "كاع", "tout / pas du tout", "all / at all", "expression", "oriental"],
  ["machi hna", "ماشي هنا", "pas ici", "not here", "direction", "oriental"],
  ["khoya l3ziz", "خويا لعزيز", "cher frère", "dear brother", "greeting", "oriental"],
  ["tchina", "تشينة", "orange (Berkane)", "orange fruit", "commerce", "oriental"],
  ["karan", "كران", "galette de pois chiches", "chickpea flatbread (Oujda)", "expression", "oriental"],
  ["barida", "باريدة", "boisson fraîche", "cold drink", "expression", "oriental"],
  ["haka", "هاكا", "comme ça", "like this", "expression", "oriental"],
  ["chwaia", "شوية", "un peu", "a bit", "number", "oriental"],
  ["qahwa kahla", "قهوة كحلة", "café noir", "black coffee", "expression", "oriental"],
  ["raja", "رجا", "attendre", "wait", "time", "oriental"],

  // Souss & Marrakech / Haouz
  ["tanmmirt", "تنميرت", "merci (amazigh)", "thank you (Amazigh)", "greeting", "souss", ["tanmirt"]],
  ["azul", "أزول", "salut (amazigh)", "hello (Amazigh)", "greeting", "souss"],
  ["manzakn", "مانزاكن", "comment vas-tu (tachelhit)", "how are you (Tachelhit)", "greeting", "souss"],
  ["labas dars", "لاباس دارس", "il/elle va bien", "he/she is well", "greeting", "souss"],
  ["a gma", "أ كما", "mon frère (tachelhit)", "my brother", "greeting", "souss", ["gma"]],
  ["a oltma", "أ أولتما", "ma sœur (tachelhit)", "my sister", "greeting", "souss"],
  ["kesh", "كش / مراكش", "Marrakech (surnom)", "Marrakech nickname", "direction", "souss", ["kech"]],
  ["tanjia", "طنجية", "plat traditionnel marrakchi", "Marrakech clay-pot stew", "expression", "souss"],
  ["bahja", "بهجة", "la joyeuse (Marrakech)", "the joyful city", "expression", "souss"],
  ["sada9a", "صداقة", "amitié / don", "friendship / charity", "expression", "souss"],
  ["argan", "أركان", "huile d'argan", "argan oil", "commerce", "souss"],
  ["tifrit", "تيفرط", "palmier / vallée", "valley / palm grove", "direction", "souss"],
  ["asif", "أسيف", "rivière (amazigh)", "river", "direction", "souss"],
  ["adrar", "أدرار", "montagne (amazigh)", "mountain", "direction", "souss"],
  ["ighrem", "إغرم", "village fortifié", "fortified village", "direction", "souss"],
  ["agadir", "أكادير", "grenier collectif", "fortified granary", "direction", "souss"],
  ["bzzaf d lkhir", "بزاف د الخير", "merci beaucoup", "many thanks", "greeting", "souss"],
  ["safi a sidi", "صافي أ سيدي", "c'est réglé monsieur", "sorted, sir", "expression", "souss"],
  ["mra7ba", "مرحبا", "bienvenue chaleureuse", "warm welcome", "greeting", "souss"],

  // Sahara / Hassaniya (Laâyoune, Dakhla, Guelmim, Tan-Tan)
  ["yaak labas", "ياك لاباس", "tout va bien ?", "is everything fine?", "greeting", "sahara"],
  ["lkhair", "الخير", "bien / paix", "goodness / peace", "greeting", "sahara"],
  ["atay sahraoui", "أتاي صحراوي", "thé sahraoui à 3 verres", "3-round Sahrawi tea", "expression", "sahara"],
  ["dara3a", "دراعية", "tunique traditionnelle hassanie", "traditional Hassaniya robe", "commerce", "sahara"],
  ["mlhfa", "ملحفة", "voile traditionnel sahraoui", "traditional Sahrawi wrap", "commerce", "sahara"],
  ["kheima", "خيمة", "tente nomade", "desert tent", "direction", "sahara"],
  ["badiya", "بادية", "campagne / désert ouvert", "open countryside", "direction", "sahara"],
  ["guerguerat", "الكركرات", "poste frontière sud", "southern border crossing", "direction", "sahara"],
  ["salam 3alaikom", "السلام عليكم", "la paix soit sur vous", "peace be upon you", "greeting", "sahara"],
  ["marhba bikom", "مرحبا بكم", "soyez les bienvenus", "welcome everyone", "greeting", "sahara"],
  ["zwin bzaf", "زوين بزاف", "très beau", "very nice", "expression", "sahara"],
  ["mchkor", "مشكور", "merci / reconnaissant", "thankful / appreciated", "greeting", "sahara"],
  ["al-rih", "الريح", "vent de l'Atlantique", "Atlantic wind", "expression", "sahara"],
  ["al-jmel", "الجمل", "dromadaire", "camel", "expression", "sahara"],

  // Central (Casablanca / Rabat / Fès / Meknès)
  ["sat", "صاط", "mec / gars (Casa)", "dude / guy (Casa slang)", "greeting", "central", ["a sat"]],
  ["sata", "صاطة", "fille / meuf (Casa)", "girl (Casa slang)", "greeting", "central"],
  ["3chiri", "عشيري", "mon pote", "my close buddy", "greeting", "central", ["3chir"]],
  ["zmr", "زمر", "bruit / problème", "noise / hassle", "expression", "central"],
  ["tfarraj", "تفرج", "regarder", "watch / observe", "expression", "central"],
  ["koulchi", "كلشي", "tout", "everything", "expression", "central", ["kolchi"]],
  ["blama", "بلا ما", "sans que", "without", "expression", "central"],
  ["rba3a", "رباعة", "bande d'amis / groupe", "squad / crew", "greeting", "central"],
  ["9ahwa", "قهوة", "café (salon)", "coffeehouse", "commerce", "central"],
  ["zellij", "زليج", "mosaïque géométrique marocaine", "Moroccan geometric tilework", "commerce", "central"],
  ["beldi", "بلدي", "authentique / local", "traditional / local", "commerce", "central"],
  ["roumi", "رومي", "moderne / industriel", "modern / imported style", "commerce", "central"],
  ["bzzf 3la lhad", "بزاف على الحد", "exagéré / excessif", "too much / over the top", "expression", "central"],
  ["tberkallah", "تبارك الله", "bravo / magnifique", "well done / blessed", "greeting", "central", ["tbarklah"]],
  ["3afak khoya", "عافاك خويا", "s'il te plaît mon frère", "please bro", "greeting", "central"],
  ["hammam l3am", "حمام", "hammam de quartier", "neighborhood hammam", "direction", "central"],
  ["derb ghalef", "درب غلف", "célèbre marché tech Casa", "famous Casa tech market", "commerce", "central"],
  ["bab lhed", "باب الحد", "porte/marché historique Rabat", "historic Rabat gate/market", "direction", "central"],
  ["l3askar", "العسكر", "discipliné / carré", "strict / orderly", "expression", "central"],
  ["khlaha lah", "خلاها الله", "laisse faire / pas grave", "leave it be", "expression", "central"],
];

export const DARIJA_REGIONAL_LEXICON: readonly DarijaLexeme[] = expand(REGIONAL_ROWS);
