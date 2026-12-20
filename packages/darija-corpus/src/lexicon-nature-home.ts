/**
 * Moroccan Darija Nature, Flora/Fauna, Agriculture, Construction & Household Lexicon.
 */
import type { DarijaLexeme, LexiconCategory } from "./lexicon.js";

type NTuple = readonly [string, string, string, string, LexiconCategory, (readonly string[])?];

function expand(rows: readonly NTuple[]): readonly DarijaLexeme[] {
  return rows.map(([arabizi, ar, fr, en, category, variants]) => ({
    arabizi,
    ar,
    fr,
    en,
    category,
    region: "national",
    ...(variants ? { variants } : {}),
  }));
}

const NATURE_HOME_ROWS: readonly NTuple[] = [
  // Agriculture, Trees & Plants
  ["chjra", "شجرة", "arbre", "tree", "expression"],
  ["nakhla", "نخلة", "palmier dattier", "date palm", "expression"],
  ["arz", "أرز", "cèdre de l'Atlas", "Atlas cedar", "expression"],
  ["zaytouna", "زيتونة", "olivier", "olive tree", "expression"],
  ["argan", "أركان", "arganier", "argan tree", "expression"],
  ["louz", "لوز", "amande / amandier", "almond", "expression"],
  ["temr", "تمر", "dattes", "dates", "expression"],
  ["remman", "رمان", "grenade (fruit)", "pomegranate", "expression"],
  ["karmous", "كرموس", "figue", "fig", "expression"],
  ["hndiya", "هندية", "figue de Barbarie", "prickly pear", "expression"],
  ["limoun", "ليمون", "orange / agrume", "orange / citrus", "expression"],
  ["hamed", "حامض", "citron", "lemon", "expression"],
  ["batata", "بطاطا", "pomme de terre", "potato", "expression"],
  ["maticha", "مطيشة", "tomate", "tomato", "expression"],
  ["bsla", "بصلة", "oignon", "onion", "expression"],
  ["touma", "تومة", "ail", "garlic", "expression"],
  ["khizo", "خيزو", "carotte", "carrot", "expression"],
  ["felfla", "فلفلة", "poivron / piment", "pepper", "expression"],
  ["graa", "قرعة", "courgette / citrouille", "zucchini / pumpkin", "expression"],
  ["qazbour", "قزبور", "coriandre", "coriander / cilantro", "expression"],
  ["ma3dnous", "معدنوس", "persil", "parsley", "expression"],
  ["ger3a", "كركاع", "noix", "walnut", "expression"],
  ["na3na3", "نعناع", "menthe fraîche", "fresh mint", "expression"],
  ["chiba", "شيبة", "absinthe (thé hiver)", "wormwood herb", "expression"],
  ["fliyou", "فليو", "menthe pouliot", "pennyroyal mint", "expression"],
  ["fllaha", "فلاحة", "agriculture", "farming / agriculture", "commerce"],
  ["saqya", "ساقية", "canal d'irrigation", "irrigation channel", "direction"],
  ["khettara", "خطارة", "canalisation souterraine oasis", "oasis underground canal", "direction"],
  ["bir", "بير", "puits", "water well", "direction"],

  // Animals & Wildlife
  ["sbe3", "سبع", "lion (Atlas)", "lion", "expression"],
  ["qird", "قرد", "singe (macaque Atlas)", "monkey / macaque", "expression"],
  ["ghzal", "غزال", "gazelle", "gazelle", "expression"],
  ["jmel", "جمل", "dromadaire", "camel", "expression"],
  ["3oud", "عود", "cheval", "horse", "expression"],
  ["kelb", "كلب", "chien", "dog", "expression"],
  ["qett", "قط", "chat", "cat", "expression", ["mech"]],
  ["khrouf", "خروف", "mouton", "sheep", "expression"],
  ["m3za", "معزة", "chèvre", "goat", "expression"],
  ["bgra", "بقرة", "vache", "cow", "expression"],
  ["tir", "طير", "oiseau", "bird", "expression"],
  ["sardine", "سردين", "sardine", "sardine", "expression"],
  ["qimroun", "قيمرون", "crevette", "shrimp", "expression"],
  ["nhla", "نحلة", "abeille", "bee", "expression"],

  // Construction, Trades & DIY
  ["bennay", "بناي", "maçon", "mason / builder", "commerce"],
  ["nejjar", "نجار", "menuisier", "carpenter", "commerce"],
  ["haddad", "حداد", "forgeron / serrurier", "blacksmith / welder", "commerce"],
  ["plombier", "بلومبي", "plombier", "plumber", "commerce"],
  ["trisyan", "تريسيان", "électricien", "electrician", "commerce"],
  ["sebbagh", "صباغ", "peintre bâtiment", "house painter", "commerce"],
  ["zlijji", "زلايجي", "poseur de zellige / carreleur", "tile master / zellige cutter", "commerce"],
  ["sima", "سيما", "ciment", "cement", "commerce"],
  ["yajour", "ياجور", "brique", "brick", "commerce"],
  ["rmla", "رملة", "sable", "sand", "commerce"],
  ["hjar", "حجر", "pierre", "stone", "commerce"],
  ["kcheb", "خشب", "bois", "wood / timber", "commerce"],
  ["hdid", "حديد", "fer / acier", "iron / steel", "commerce"],
  ["sbgha", "صباغة", "peinture", "paint", "commerce"],
  ["jaj", "جاج", "verre / vitre", "glass", "commerce"],
  ["mtrqa", "مطرقة", "marteau", "hammer", "expression"],
  ["turnovis", "طورنوفيس", "tournevis", "screwdriver", "expression"],
  ["mizan", "ميزان", "balance / niveau", "scale / level", "expression"],

  // Clothing & Everyday Items
  ["srwal", "سروال", "pantalon", "pants / trousers", "commerce"],
  ["qmija", "قميجة", "chemise", "shirt", "commerce"],
  ["t-shirt", "تيشورت", "t-shirt", "t-shirt", "commerce"],
  ["jakita", "جاكيطة", "veste", "jacket", "commerce"],
  ["spadrina", "سبردينة", "baskets / sneakers", "sneakers", "commerce"],
  ["sbbat", "صباط", "chaussure", "shoe", "commerce"],
  ["chach", "شاش", "turban / foulard", "scarf / wrap", "commerce"],
  ["khatem", "خاتم", "bague / étoile", "ring", "commerce"],
  ["ndader", "نظاضر", "lunettes", "glasses", "expression"],
  ["sac", "ساك", "sac à dos / main", "bag", "commerce"],
  ["manta", "مانطة", "couverture", "blanket", "expression"],
  ["mkhdda", "مخدة", "oreiller", "pillow", "expression"],
  ["fota", "فوطة", "serviette", "towel", "expression"],
  ["sabon", "صابون", "savon", "soap", "commerce"],
  ["berrad", "براد", "théière marocaine", "Moroccan teapot", "expression"],
  ["kass", "كاس", "verre à thé", "tea glass", "expression"],
  ["siniya", "صينية", "plateau à thé en métal", "metal tea tray", "expression"],
  ["qasriya", "قصرية", "grand plat à couscous", "couscous serving dish", "expression"],
  ["majmar", "مجمر", "braséro en terre cuite", "charcoal brazier", "expression"],
  ["mous", "موس", "couteau", "knife", "expression"],
  ["m3lqa", "معلقة", "cuillère", "spoon", "expression"],
  ["forchita", "فرشيطة", "fourchette", "fork", "expression"],
];

export const DARIJA_NATURE_HOME_LEXICON: readonly DarijaLexeme[] = expand(NATURE_HOME_ROWS);
