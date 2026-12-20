export interface EducationInstitution {
  readonly id: string;
  readonly acronym: string;
  readonly nameFr: string;
  readonly nameAr: string;
  readonly city: string;
  readonly regionCode: string;
  readonly kind: "university" | "engineering" | "business" | "vocational" | "research";
  readonly website: string;
}

export const MOROCCO_EDUCATION_CATALOG: readonly EducationInstitution[] = [
  { id: "um5", acronym: "UM5", nameFr: "Université Mohammed V de Rabat", nameAr: "جامعة محمد الخامس بالرباط", city: "Rabat", regionCode: "04", kind: "university", website: "https://www.um5.ac.ma" },
  { id: "uh2c", acronym: "UH2C", nameFr: "Université Hassan II de Casablanca", nameAr: "جامعة الحسن الثاني بالدار البيضاء", city: "Casablanca", regionCode: "06", kind: "university", website: "https://www.univh2c.ma" },
  { id: "uca", acronym: "UCA", nameFr: "Université Cadi Ayyad", nameAr: "جامعة القاضي عياض", city: "Marrakech", regionCode: "07", kind: "university", website: "https://www.uca.ma" },
  { id: "usmba", acronym: "USMBA", nameFr: "Université Sidi Mohamed Ben Abdellah", nameAr: "جامعة سيدي محمد بن عبد الله", city: "Fès", regionCode: "03", kind: "university", website: "https://www.usmba.ac.ma" },
  { id: "uae", acronym: "UAE", nameFr: "Université Abdelmalek Essaâdi", nameAr: "جامعة عبد المالك السعدي", city: "Tétouan", regionCode: "01", kind: "university", website: "https://www.uae.ac.ma" },
  { id: "uiz", acronym: "UIZ", nameFr: "Université Ibn Zohr", nameAr: "جامعة ابن زهر", city: "Agadir", regionCode: "09", kind: "university", website: "https://www.uiz.ac.ma" },
  { id: "ump", acronym: "UMP", nameFr: "Université Mohammed Premier", nameAr: "جامعة محمد الأول", city: "Oujda", regionCode: "02", kind: "university", website: "https://www.ump.ma" },
  { id: "uit", acronym: "UIT", nameFr: "Université Ibn Tofaïl", nameAr: "جامعة ابن طفيل", city: "Kénitra", regionCode: "04", kind: "university", website: "https://www.uit.ac.ma" },
  { id: "umi", acronym: "UMI", nameFr: "Université Moulay Ismaïl", nameAr: "جامعة مولاي إسماعيل", city: "Meknès", regionCode: "03", kind: "university", website: "https://www.umi.ac.ma" },
  { id: "ucd", acronym: "UCD", nameFr: "Université Chouaïb Doukkali", nameAr: "جامعة شعيب الدكالي", city: "El Jadida", regionCode: "06", kind: "university", website: "https://www.ucd.ac.ma" },
  { id: "usms", acronym: "USMS", nameFr: "Université Sultan Moulay Slimane", nameAr: "جامعة السلطان مولاي سليمان", city: "Béni Mellal", regionCode: "05", kind: "university", website: "https://www.usms.ac.ma" },
  { id: "uh1", acronym: "UH1", nameFr: "Université Hassan Premier", nameAr: "جامعة الحسن الأول", city: "Settat", regionCode: "06", kind: "university", website: "https://www.uh1.ac.ma" },
  { id: "um6p", acronym: "UM6P", nameFr: "Université Mohammed VI Polytechnique", nameAr: "جامعة محمد السادس متعددة التخصصات التقنية", city: "Ben Guerir", regionCode: "07", kind: "research", website: "https://um6p.ma" },
  { id: "aui", acronym: "AUI", nameFr: "Al Akhawayn University in Ifrane", nameAr: "جامعة الأخوين بإفران", city: "Ifrane", regionCode: "03", kind: "university", website: "https://www.aui.ma" },
  { id: "emi", acronym: "EMI", nameFr: "École Mohammadia d'Ingénieurs", nameAr: "المدرسة المحمدية للمهندسين", city: "Rabat", regionCode: "04", kind: "engineering", website: "https://www.emi.ac.ma" },
  { id: "ensias", acronym: "ENSIAS", nameFr: "École Nationale Supérieure d'Informatique et d'Analyse des Systèmes", nameAr: "المدرسة الوطنية العليا للمعلوميات وتحليل النظم", city: "Rabat", regionCode: "04", kind: "engineering", website: "http://ensias.um5.ac.ma" },
  { id: "inpt", acronym: "INPT", nameFr: "Institut National des Postes et Télécommunications", nameAr: "المعهد الوطني للبريد والمواصلات", city: "Rabat", regionCode: "04", kind: "engineering", website: "https://www.inpt.ac.ma" },
  { id: "ehtp", acronym: "EHTP", nameFr: "École Hassania des Travaux Publics", nameAr: "المدرسة الحسنية للأشغال العمومية", city: "Casablanca", regionCode: "06", kind: "engineering", website: "https://www.ehtp.ac.ma" },
  { id: "ensem", acronym: "ENSEM", nameFr: "École Nationale Supérieure d'Électricité et de Mécanique", nameAr: "المدرسة الوطنية العليا للكهرباء والميكانيك", city: "Casablanca", regionCode: "06", kind: "engineering", website: "https://www.ensem.ac.ma" },
  { id: "ensam-casa", acronym: "ENSAM Casa", nameFr: "École Nationale Supérieure d'Arts et Métiers Casablanca", nameAr: "المدرسة الوطنية العليا للفنون والمهن الدار البيضاء", city: "Casablanca", regionCode: "06", kind: "engineering", website: "https://www.ensam-casa.ma" },
  { id: "ensam-meknes", acronym: "ENSAM Meknès", nameFr: "École Nationale Supérieure d'Arts et Métiers Meknès", nameAr: "المدرسة الوطنية العليا للفنون والمهن مكناس", city: "Meknès", regionCode: "03", kind: "engineering", website: "https://www.ensam-umi.ac.ma" },
  { id: "ensat", acronym: "ENSA Tanger", nameFr: "École Nationale des Sciences Appliquées de Tanger", nameAr: "المدرسة الوطنية للعلوم التطبيقية بطنجة", city: "Tanger", regionCode: "01", kind: "engineering", website: "https://ensat.ac.ma" },
  { id: "ensaa", acronym: "ENSA Agadir", nameFr: "École Nationale des Sciences Appliquées d'Agadir", nameAr: "المدرسة الوطنية للعلوم التطبيقية بأكادير", city: "Agadir", regionCode: "09", kind: "engineering", website: "https://www.ensa-agadir.ac.ma" },
  { id: "ensa-marrakech", acronym: "ENSA Marrakech", nameFr: "École Nationale des Sciences Appliquées de Marrakech", nameAr: "المدرسة الوطنية للعلوم التطبيقية بمراكش", city: "Marrakech", regionCode: "07", kind: "engineering", website: "https://www.ensa.ac.ma" },
  { id: "insea", acronym: "INSEA", nameFr: "Institut National de Statistique et d'Économie Appliquée", nameAr: "المعهد الوطني للإحصاء والاقتصاد التطبيقي", city: "Rabat", regionCode: "04", kind: "engineering", website: "https://insea.ac.ma" },
  { id: "iscae", acronym: "ISCAE", nameFr: "Institut Supérieur de Commerce et d'Administration des Entreprises", nameAr: "المعهد العالي للتجارة وإدارة المقاولات", city: "Casablanca", regionCode: "06", kind: "business", website: "https://www.groupeiscae.ma" },
  { id: "encg-casa", acronym: "ENCG Casa", nameFr: "École Nationale de Commerce et de Gestion Casablanca", nameAr: "المدرسة الوطنية للتجارة والتسيير الدار البيضاء", city: "Casablanca", regionCode: "06", kind: "business", website: "https://www.encgcasa.ma" },
  { id: "1337", acronym: "1337", nameFr: "1337 Coding School (UM6P / 42 Network)", nameAr: "مدرسة 1337 للبرمجة", city: "Khouribga", regionCode: "05", kind: "vocational", website: "https://1337.ma" },
  { id: "youcode", acronym: "YouCode", nameFr: "YouCode (OCP / Simplon)", nameAr: "يوكود", city: "Youssoufia", regionCode: "07", kind: "vocational", website: "https://youcode.ma" },
  { id: "ofppt", acronym: "OFPPT", nameFr: "Office de la Formation Professionnelle et de la Promotion du Travail", nameAr: "مكتب التكوين المهني وإنعاش الشغل", city: "Casablanca", regionCode: "06", kind: "vocational", website: "https://www.ofppt.ma" },
];

export function findEducation(query: string): EducationInstitution[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...MOROCCO_EDUCATION_CATALOG];
  return MOROCCO_EDUCATION_CATALOG.filter(
    (e) =>
      e.acronym.toLowerCase().includes(q) ||
      e.nameFr.toLowerCase().includes(q) ||
      e.city.toLowerCase().includes(q) ||
      e.kind.includes(q) ||
      e.nameAr.includes(query.trim())
  );
}
