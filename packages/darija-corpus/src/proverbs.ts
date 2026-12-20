/**
 * Curated Moroccan Proverbs & Cultural Expressions (Darija, Arabic, French, English).
 */

export interface MoroccanProverb {
  readonly id: string;
  readonly arabizi: string;
  readonly ar: string;
  readonly fr: string;
  readonly en: string;
  readonly theme: "wisdom" | "patience" | "work" | "community" | "commerce" | "humor";
  readonly meaning: string;
}

export const MOROCCAN_PROVERBS: readonly MoroccanProverb[] = [
  { id: "p01", arabizi: "lli bgha l3sel ysber l qris nnhal", ar: "لي بغا العسل يصبر لقريص النحل", fr: "Qui veut du miel doit supporter les piqûres d'abeilles", en: "No pain, no gain", theme: "work", meaning: "Valuable rewards require effort and endurance." },
  { id: "p02", arabizi: "chwiya b chwiya kayhmel lwad", ar: "شوية بشوية كيحمل الواد", fr: "Petit à petit la rivière grossit", en: "Little by little the river fills", theme: "patience", meaning: "Consistent small progress builds massive results." },
  { id: "p03", arabizi: "qbel ma tkhti qis b 3aynik", ar: "قبل ما تخطي قيس بعينيك", fr: "Avant de faire un pas, mesure avec tes yeux", en: "Look before you leap", theme: "wisdom", meaning: "Assess risks and facts before committing." },
  { id: "p04", arabizi: "lli zreb mat", ar: "لي زرب مات", fr: "Qui se précipite échoue", en: "Haste makes waste", theme: "patience", meaning: "Rushing introduces avoidable mistakes." },
  { id: "p05", arabizi: "khod ra3i ldar qbel ldar", ar: "الجار قبل الدار", fr: "Choisis le voisin avant la maison", en: "Choose the neighbor before the house", theme: "community", meaning: "Your community matters more than the building itself." },
  { id: "p06", arabizi: "lhedra f dher machi bhal f lwjeh", ar: "الهدرة فالظهر ماشي بحال فالوجه", fr: "Parler dans le dos n'est pas comme parler en face", en: "Speaking behind someone's back differs from facing them", theme: "wisdom", meaning: "Direct honesty earns more respect than gossip." },
  { id: "p07", arabizi: "dwa lwaqt sabr", ar: "دوا الوقت الصبر", fr: "Le remède du temps est la patience", en: "Patience is the cure of time", theme: "patience", meaning: "Some problems resolve only with steady time." },
  { id: "p08", arabizi: "lli ma 3ndo sid ydir lih rasso sid", ar: "لي ما عندو هم يولدو", fr: "Qui n'a pas de souci s'en invente", en: "Idle hands invent trouble", theme: "humor", meaning: "Don't overcomplicate peaceful situations." },
  { id: "p09", arabizi: "mcha flous lben f ghayt zben", ar: "مشات فلوس اللبن فزعيط", fr: "L'argent du lait est parti en fumée", en: "Easy come, easy go", theme: "commerce", meaning: "Watch out for careless spending on fleeting gains." },
  { id: "p10", arabizi: "lm3qoul kayban f l3mal", ar: "المعقول كيبان فالعمل", fr: "Le sérieux se voit dans les actes", en: "Actions speak louder than words", theme: "work", meaning: "Reliability is proven by shipped execution." },
  { id: "p11", arabizi: "kolchi b lweqt", ar: "كلشي بالوقت", fr: "Chaque chose en son temps", en: "Everything happens in its right time", theme: "patience", meaning: "Timing is critical in life and business." },
  { id: "p12", arabizi: "lli 3ndo flousso 3ndo klamo", ar: "لي عندو فلوسو عندو كلامو", fr: "Celui qui paie garde la main", en: "Financial independence buys freedom", theme: "commerce", meaning: "Control your capital to preserve autonomy." },
  { id: "p13", arabizi: "f lharaka baraka", ar: "فالحركة بركة", fr: "Dans le mouvement il y a la bénédiction", en: "Action brings blessing and opportunity", theme: "work", meaning: "Showing up and building opens doors." },
  { id: "p14", arabizi: "danya hanya", ar: "الدنيا هانية", fr: "La vie est cool / pas de souci", en: "No worries, all good", theme: "humor", meaning: "Everyday Moroccan expression of calm optimism." },
  { id: "p15", arabizi: "l9aleb ghalib", ar: "القلب غالب", fr: "Le cœur finit toujours par l'emporter", en: "The heart prevails", theme: "community", meaning: "Empathy and sincerity win trust over time." },
  { id: "p16", arabizi: "yed whda ma katseffeqch", ar: "يد وحدة ما كتصفقش", fr: "Une seule main ne peut applaudir", en: "One hand cannot clap alone", theme: "community", meaning: "Teamwork multiplies what individuals cannot do alone." },
  { id: "p17", arabizi: "mra f lbal w mra f lqalb", ar: "الدار اللي فيها المحبة كبيرة", fr: "Une maison pleine d'amour est toujours grande", en: "A home filled with warmth is always spacious", theme: "community", meaning: "Hospitality matters more than square footage." },
  { id: "p18", arabizi: "hseb qbel ma tchri", ar: "حسب قبل ما تشري", fr: "Calcule avant d'acheter", en: "Calculate before you buy", theme: "commerce", meaning: "Check unit economics before spending." },
  { id: "p19", arabizi: "dir lkhir o nsah", ar: "دير الخير ونساه", fr: "Fais le bien et oublie-le", en: "Do good and expect nothing back", theme: "wisdom", meaning: "Generosity without scorekeeping builds lasting character." },
  { id: "p20", arabizi: "sraha raha", ar: "الصراحة راحة", fr: "La franchise est un soulagement", en: "Honesty brings peace of mind", theme: "wisdom", meaning: "Being transparent avoids long-term friction." },
  { id: "p21", arabizi: "al-waqt bhal ssif", ar: "الوقت بحال السيف", fr: "Le temps est comme une épée", en: "Time cuts like a sword", theme: "work", meaning: "Respect deadlines — unused time never returns." },
  { id: "p22", arabizi: "safer t3ref nass", ar: "سافر تعرف الناس", fr: "Voyage pour connaître les gens", en: "Travel broadens understanding", theme: "wisdom", meaning: "Seeing different regions deepens judgment." },
  { id: "p23", arabizi: "lli qra nja", ar: "لي قرا نجا", fr: "Celui qui apprend s'en sort", en: "Knowledge protects and elevates", theme: "work", meaning: "Continuous learning compounds across a career." },
  { id: "p24", arabizi: "khir lklam ma qall w dell", ar: "خير الكلام ما قل ودل", fr: "La meilleure parole est concise et précise", en: "Brevity with clarity is best", theme: "wisdom", meaning: "Say more with fewer, sharper words." },
];

export function searchMoroccanProverbs(query: string, theme?: MoroccanProverb["theme"]): readonly MoroccanProverb[] {
  const q = query.trim().toLowerCase();
  return MOROCCAN_PROVERBS.filter((p) => {
    if (theme && p.theme !== theme) return false;
    if (!q) return true;
    return (
      p.arabizi.toLowerCase().includes(q) ||
      p.ar.includes(q) ||
      p.fr.toLowerCase().includes(q) ||
      p.en.toLowerCase().includes(q) ||
      p.meaning.toLowerCase().includes(q)
    );
  });
}
