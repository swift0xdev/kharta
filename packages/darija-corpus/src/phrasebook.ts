/**
 * Practical Moroccan Darija Conversational Phrasebook (Arabic, Arabizi, French, English)
 * spanning everyday greetings, e-commerce COD support, transport, markets, tech teams & emergencies.
 */

export interface PhrasebookEntry {
  readonly id: string;
  readonly situation: "greeting" | "cod_support" | "market" | "transport" | "tech_team" | "food" | "emergency";
  readonly arabizi: string;
  readonly ar: string;
  readonly fr: string;
  readonly en: string;
}

export const MOROCCAN_PHRASEBOOK: readonly PhrasebookEntry[] = [
  // Greetings
  { id: "g1", situation: "greeting", arabizi: "Salam khoya, labas 3lik?", ar: "سلام خويا، لاباس عليك؟", fr: "Salut mon frère, comment vas-tu ?", en: "Hey bro, how are you doing?" },
  { id: "g2", situation: "greeting", arabizi: "Labas lhamdolillah, o nta?", ar: "لاباس الحمد لله، ونتا؟", fr: "Bien merci à Dieu, et toi ?", en: "Doing well thank God, and you?" },
  { id: "g3", situation: "greeting", arabizi: "Marhba bik f ay waqt", ar: "مرحبا بيك فأي وقت", fr: "Bienvenue à tout moment", en: "You're welcome anytime" },
  { id: "g4", situation: "greeting", arabizi: "Tberkallah 3lik, khedma nqiya", ar: "تبارك الله عليك، خدمة نقية", fr: "Bravo à toi, travail propre", en: "Great job, really clean work" },
  { id: "g5", situation: "greeting", arabizi: "Danya hanya, machi mochkil", ar: "الدنيا هانية، ماشي مشكل", fr: "Aucun souci, pas de problème", en: "No worries at all, no problem" },
  { id: "g6", situation: "greeting", arabizi: "Allah y3tik saha", ar: "الله يعطيك الصحة", fr: "Que Dieu te donne la santé (merci/bravo)", en: "Well done / thank you warmly" },
  { id: "g7", situation: "greeting", arabizi: "Bslama, nthallaw f rasek", ar: "بسلامة، تهلا فراسك", fr: "Au revoir, prends soin de toi", en: "Goodbye, take care of yourself" },

  // E-Commerce COD Support
  { id: "c1", situation: "cod_support", arabizi: "Salam, bghina n'confirméw m3ak la commande dyalk", ar: "سلام، بغينا نأكدوا معاك الطلبية ديالك", fr: "Bonjour, nous souhaitons confirmer votre commande", en: "Hello, we'd like to confirm your order" },
  { id: "c2", situation: "cod_support", arabizi: "Tawsil fabor f 24h l Casa o Rabat", ar: "التوصيل فابور ف 24 ساعة لكازا والرباط", fr: "Livraison gratuite en 24h à Casa et Rabat", en: "Free 24h delivery to Casablanca and Rabat" },
  { id: "c3", situation: "cod_support", arabizi: "Lkhlas 3nd l'istilam, tqder tqelleb l'produit qbel ma tkhelles", ar: "الخلاص عند الاستلام، تقدر تقلب المنتج قبل ما تخلص", fr: "Paiement à la livraison, vérification possible avant paiement", en: "Cash on delivery; you may inspect the item before paying" },
  { id: "c4", situation: "cod_support", arabizi: "3afak sift lina l'adresse kamla m3a nmra d tilifon", ar: "عافاك صيفط لينا العنوان كامل مع رقم التليفون", fr: "Merci de nous envoyer l'adresse complète et le numéro", en: "Please send your full address and phone number" },
  { id: "c5", situation: "cod_support", arabizi: "Livreur ghadi ytasel bik ssbah qbel ma ywsel", ar: "الليفرور غادي يتاصل بيك الصباح قبل ما يوصل", fr: "Le livreur vous appellera le matin avant son passage", en: "The courier will call you in the morning before arriving" },
  { id: "c6", situation: "cod_support", arabizi: "Smah lina 3la tta2khir, l'colis khrej lyoma", ar: "سمح لينا على التأخير، الكولي خرج اليوم", fr: "Désolé pour le retard, le colis est expédié aujourd'hui", en: "Sorry for the delay, your parcel shipped today" },
  { id: "c7", situation: "cod_support", arabizi: "Kayn retour fabor f moddat 7 yam ila ma3jbekch", ar: "كاين روتور فابور فمدة 7 أيام إلى ماعجبكش", fr: "Retour gratuit sous 7 jours si ça ne convient pas", en: "Free return within 7 days if you're not satisfied" },
  { id: "c8", situation: "cod_support", arabizi: "Wach momkin nbaddel l'mow3id l ghdda l3chiya?", ar: "واش ممكن نبدل الموعد لغدا العشية؟", fr: "Peut-on reporter la livraison à demain après-midi ?", en: "Can we reschedule delivery to tomorrow afternoon?" },

  // Market & Bargaining
  { id: "m1", situation: "market", arabizi: "Chhal had chi afak?", ar: "شحال هاد الشي عافاك؟", fr: "Combien coûte ceci s'il vous plaît ?", en: "How much is this please?" },
  { id: "m2", situation: "market", arabizi: "Ghali chwiya, naqs lina chi haja", ar: "غالي شوية، نقص لينا شي حاجة", fr: "Un peu cher, faites-nous un prix", en: "A bit pricey, can you lower the price?" },
  { id: "m3", situation: "market", arabizi: "Chhal akhir taman?", ar: "شحال آخر ثمن؟", fr: "Quel est votre dernier prix ?", en: "What is your best final price?" },
  { id: "m4", situation: "market", arabizi: "Wach had chi asli o beldi?", ar: "واش هاد الشي أصلي وبلدي؟", fr: "Est-ce authentique et artisanal ?", en: "Is this genuine and locally crafted?" },
  { id: "m5", situation: "market", arabizi: "Ma 3andich sserf, 3tini lbaqi afak", ar: "ما عنديش الصرف، عطيني الباقي عافاك", fr: "Je n'ai pas la monnaie, rendez-moi le reste", en: "I don't have small change, please give change" },

  // Transport & Directions
  { id: "t1", situation: "transport", arabizi: "Fin jat l'mahatta d Al Boraq?", ar: "فين جات المحطة د البراق؟", fr: "Où se trouve la gare Al Boraq ?", en: "Where is the Al Boraq high-speed station?" },
  { id: "t2", situation: "transport", arabizi: "Sir nichan, men b3d dor 3la limn", ar: "سير نيشان، من بعد دور على ليمن", fr: "Allez tout droit, puis tournez à droite", en: "Go straight ahead, then turn right" },
  { id: "t3", situation: "transport", arabizi: "Qrib wla b3id men hna?", ar: "قريب ولا بعيد من هنا؟", fr: "Est-ce proche ou loin d'ici ?", en: "Is it close or far from here?" },
  { id: "t4", situation: "transport", arabizi: "Chhal khassni nkhelles l l'autoroute?", ar: "شحال خاصني نخلص للوطوروت؟", fr: "Combien coûte le péage d'autoroute ?", en: "How much is the highway toll?" },
  { id: "t5", situation: "transport", arabizi: "Imta kaykhrj l'train l jay l Marrakech?", ar: "إيمتا كيخرج التران الجاي لمراكش؟", fr: "Quand part le prochain train pour Marrakech ?", en: "When does the next train leave for Marrakech?" },
  { id: "t6", situation: "transport", arabizi: "Hbbetni hna afak, hda rond-point", ar: "هبطني هنا عافاك، حدا روندبوان", fr: "Déposez-moi ici s'il vous plaît, près du rond-point", en: "Drop me off here please, by the roundabout" },

  // Tech Team & Dev Standups
  { id: "d1", situation: "tech_team", arabizi: "Koulchi kheddam mzian f prod, 0 erreurs", ar: "كلشي خدام مزيان ف البرود", fr: "Tout tourne proprement en production, 0 erreur", en: "Everything runs cleanly in prod, zero errors" },
  { id: "d2", situation: "tech_team", arabizi: "Pushit l'code o l'tests kamlin dazo", ar: "بوشيت الكود ولي تيست كاملين دازو", fr: "J'ai poussé le code et tous les tests passent", en: "I pushed the code and all tests passed" },
  { id: "d3", situation: "tech_team", arabizi: "Khassna nfixiw had l'bug qbel ma ndéployiw", ar: "خاصنا نفيكسيو هاد الباغ قبل ما نديبلويو", fr: "Il faut corriger ce bug avant de déployer", en: "We need to fix this bug before deploying" },
  { id: "d4", situation: "tech_team", arabizi: "Had l'outil 100% offline, makaytsift ta byte l berra", ar: "هاد الأداة أوفلاين بالكامل", fr: "Cet outil est 100% hors-ligne, aucune donnée ne sort", en: "This tool is 100% offline, zero bytes leave locally" },
  { id: "d5", situation: "tech_team", arabizi: "3afak dir review l PR dyali ila saliti", ar: "عافاك دير ريفيو لـ PR ديالي إلى ساليتي", fr: "Peux-tu relire ma PR quand tu as un moment ?", en: "Please review my PR when you're free" },

  // Food & Hospitality
  { id: "f1", situation: "food", arabizi: "Wahd barrad d atay b na3na3 afak", ar: "واحد براد د أتاي بالنعناع عافاك", fr: "Une théière de thé à la menthe s'il vous plaît", en: "One pot of mint tea please" },
  { id: "f2", situation: "food", arabizi: "Bsahtek o rahtek!", ar: "بصحتك وراحتك!", fr: "À ta santé / bon appétit !", en: "Enjoy your meal / good health to you!" },
  { id: "f3", situation: "food", arabizi: "Lmakla bnina bezzaf, saha!", ar: "الماكلة بنينة بزاف، صحة!", fr: "Le repas est délicieux, merci !", en: "The food is super delicious, thanks!" },
  { id: "f4", situation: "food", arabizi: "L'hissab afak", ar: "الحساب عافاك", fr: "L'addition s'il vous plaît", en: "The bill please" },

  // Emergencies
  { id: "e1", situation: "emergency", arabizi: "3afak 3ayt l'ambulance / l'pompiers (15)", ar: "عافاك عيط للإسعاف / الوقاية المدنية (15)", fr: "Appelez les secours / pompiers (15) SVP", en: "Please call the ambulance / fire dept (15)" },
  { id: "e2", situation: "emergency", arabizi: "3ayt l'police (19) f l'mdina aw Gendarmerie (177)", ar: "عيط للشرطة (19) أو الدرك الملكي (177)", fr: "Appelez la police (19) ou gendarmerie (177)", en: "Call urban police (19) or Gendarmerie (177)" },
  { id: "e3", situation: "emergency", arabizi: "Fin aqrab sbitar / pharmacie de garde?", ar: "فين أقرب سبيطار / فرماسيان دي غارد؟", fr: "Où est l'hôpital ou pharmacie de garde le plus proche ?", en: "Where is the nearest hospital or night pharmacy?" },
];

export function searchPhrasebook(
  query: string,
  situation?: PhrasebookEntry["situation"]
): readonly PhrasebookEntry[] {
  const q = query.trim().toLowerCase();
  return MOROCCAN_PHRASEBOOK.filter((p) => {
    if (situation && p.situation !== situation) return false;
    if (!q) return true;
    return (
      p.arabizi.toLowerCase().includes(q) ||
      p.ar.includes(q) ||
      p.fr.toLowerCase().includes(q) ||
      p.en.toLowerCase().includes(q)
    );
  });
}
